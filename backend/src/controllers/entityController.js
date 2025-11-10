import { Bus } from '../models/Bus.js';
import { Route } from '../models/Route.js';
import { Trip } from '../models/Trip.js';
import { User } from '../models/User.js';

// Generic CRUD helpers (minimal)
export const createBus = async (req, res) => {
  try { const doc = await Bus.create(req.body); res.json(doc); } catch (e) { console.error(e); res.status(400).json({ message: e.message }); }
};
export const listBuses = async (req, res) => { res.json(await Bus.find().lean()); };
export const createRoute = async (req, res) => {
  try { const doc = await Route.create(req.body); res.json(doc); } catch (e) { console.error(e); res.status(400).json({ message: e.message }); }
};
export const listRoutes = async (req, res) => { res.json(await Route.find().lean()); };
export const createUser = async (req, res) => { try { const doc = await User.create(req.body); res.json(doc); } catch (e) { console.error(e); res.status(400).json({ message: e.message }); } };
export const listUsers = async (req, res) => { res.json(await User.find().lean()); };

export const createTrip = async (req, res) => {
  try {
    const { busId, routeId, passengers } = req.body;
    const route = await Route.findById(routeId).lean();
    if (!route) return res.status(404).json({ message: 'Route not found' });
    const trip = await Trip.create({ busId, routeId, stops: route.stops, passengers, status: 'scheduled' });
    res.json(trip);
  } catch (e) { console.error(e); res.status(400).json({ message: e.message }); }
};
export const listTrips = async (req, res) => { res.json(await Trip.find().lean()); };
export const startTrip = async (req, res) => {
  const { id } = req.params;
  const trip = await Trip.findById(id);
  if (!trip) return res.status(404).json({ message: 'Trip not found' });
  trip.status = 'in-progress';
  trip.startTime = new Date();
  await trip.save();
  res.json(trip);
};
export const endTrip = async (req, res) => {
  const { id } = req.params;
  const trip = await Trip.findById(id);
  if (!trip) return res.status(404).json({ message: 'Trip not found' });
  trip.status = 'completed';
  trip.endTime = new Date();
  await trip.save();
  res.json(trip);
};
