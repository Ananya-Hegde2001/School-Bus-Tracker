import { getRedis } from '../config/redis.js';
import { Location } from '../models/Location.js';

export async function getLiveBuses(req, res) {
  try {
    const redis = getRedis();
    // This simple implementation lists keys and returns their values
    const keys = await redis.keys('bus:last:*');
    const values = await Promise.all(keys.map(k => redis.get(k)));
    const items = values.filter(Boolean).map(v => JSON.parse(v));
    res.json(items);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load live buses' });
  }
}

export async function getLiveBusById(req, res) {
  try {
    const { id } = req.params;
    const redis = getRedis();
    const value = await redis.get(`bus:last:${id}`);
    if (value) return res.json(JSON.parse(value));
    // Fallback from DB
    const latest = await Location.findOne({ busId: id }).sort({ timestamp: -1 }).lean();
    if (!latest) return res.status(404).json({ message: 'Not found' });
    return res.json({
      busId: id,
      tripId: latest.tripId,
      coords: { lat: latest.location.coordinates[1], lng: latest.location.coordinates[0] },
      speed: latest.speed || 0,
      ts: latest.timestamp
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load bus' });
  }
}
