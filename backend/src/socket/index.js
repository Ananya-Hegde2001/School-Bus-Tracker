import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { getRedis } from '../config/redis.js';
import { Location } from '../models/Location.js';
import { Trip } from '../models/Trip.js';
import { checkGeofence } from '../services/geofence.js';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function setupSocket(httpServer, path = '/socket.io') {
  const io = new Server(httpServer, { path, cors: { origin: '*' } });

  // Attempt Redis adapter; if stubbed, rooms still work locally
    // Try to enable Redis adapter only if real Redis client is available
    try {
      const pubClient = getRedis();
      const subClient = pubClient.duplicate?.();
      if (pubClient && subClient && typeof subClient.subscribe === 'function' && typeof pubClient.publish === 'function') {
        io.adapter(createAdapter(pubClient, subClient));
        console.log('Socket.IO using Redis adapter');
      } else {
        console.log('Socket.IO running without Redis adapter');
      }
  } catch (e) {
      console.log('Socket.IO adapter disabled (Redis not available)');
  }

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('unauthorized'));
    try {
      const payload = jwt.verify(token, config.jwtSecret);
      socket.data.user = payload;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    // Join rooms for trip/bus
    socket.on('join', ({ busId, tripId }) => {
      if (busId) socket.join(`bus:${busId}`);
      if (tripId) socket.join(`trip:${tripId}`);
    });

    // Driver sends location updates
    socket.on('location:update', async (payload) => {
      try {
        const { busId, tripId, coords, speed } = payload; // coords: { lat, lng }
        if (!busId || !tripId || !coords) return;
        const doc = await Location.create({
          busId,
          tripId,
          location: { type: 'Point', coordinates: [coords.lng, coords.lat] },
          speed: speed || null,
        });
        // Cache last location in Redis
        const redis = getRedis();
        const key = `bus:last:${busId}`;
        await redis.set(key, JSON.stringify({ busId, tripId, coords, speed, ts: doc.timestamp.toISOString() }), 'EX', 3600);
        // Broadcast
        io.to(`bus:${busId}`).emit('bus:location', { busId, tripId, coords, speed, ts: doc.timestamp });
        io.to(`trip:${tripId}`).emit('bus:location', { busId, tripId, coords, speed, ts: doc.timestamp });
        // Geofence
        const trip = await Trip.findById(tripId).lean();
        const gf = checkGeofence([coords.lng, coords.lat], trip);
        if (gf) {
          io.to(`trip:${tripId}`).emit('bus:geofence', { tripId, busId, ...gf });
        }
      } catch (e) {
        console.error('location:update error', e);
      }
    });
  });

  return io;
}
