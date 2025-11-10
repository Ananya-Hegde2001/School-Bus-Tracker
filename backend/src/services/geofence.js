import * as turf from '@turf/turf';
import { Trip } from '../models/Trip.js';

export function checkGeofence(locationPoint, trip) {
  if (!trip?.stops?.length) return null;
  for (const stop of trip.stops) {
    const stopPoint = turf.point([stop.lng, stop.lat]);
    const busPoint = turf.point(locationPoint);
    const distance = turf.distance(stopPoint, busPoint, { units: 'meters' });
    if (distance <= 50) { // 50m radius
      return { event: 'near-stop', stop };
    }
  }
  return null;
}
