import axios from 'axios';
import { Trip } from '../models/Trip.js';
import { Location } from '../models/Location.js';
import { config } from '../config/env.js';

// Simplified ETA calculation using Google Directions for next stop
export async function getETAForTrip(tripId) {
  const trip = await Trip.findById(tripId).lean();
  if (!trip || trip.status !== 'in-progress') return { eta: null, message: 'Trip not active' };
  const latestLoc = await Location.findOne({ tripId }).sort({ timestamp: -1 }).lean();
  if (!latestLoc) return { eta: null, message: 'No location yet' };
  // Pick next stop by sequence (first with sequence greater than num of stops visited?) Simplify: first stop.
  const nextStop = trip.stops[0];
  if (!nextStop) return { eta: null, message: 'No stops' };
  const origin = `${latestLoc.location.coordinates[1]},${latestLoc.location.coordinates[0]}`; // lat,lng
  const destination = `${nextStop.lat},${nextStop.lng}`;
  if (!config.googleApiKey) return { eta: null, message: 'Missing Google API Key' };
  const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&key=${config.googleApiKey}`;
  const { data } = await axios.get(url);
  const leg = data.routes?.[0]?.legs?.[0];
  if (!leg) return { eta: null, message: 'No route data' };
  return { etaSeconds: leg.duration.value, distanceMeters: leg.distance.value, nextStop: nextStop.name };
}
