import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { createBus, listBuses, createRoute, listRoutes, createUser, listUsers, createTrip, listTrips, startTrip, endTrip } from '../controllers/entityController.js';
import { getETA } from '../controllers/etaController.js';

const router = Router();

router.post('/buses', auth(['Admin','Dispatcher']), createBus);
router.get('/buses', auth(['Admin','Dispatcher']), listBuses);
router.post('/routes', auth(['Admin','Dispatcher']), createRoute);
router.get('/routes', auth(['Admin','Dispatcher','Driver']), listRoutes);
router.post('/users', auth(['Admin']), createUser);
router.get('/users', auth(['Admin']), listUsers);
router.post('/trips', auth(['Admin','Dispatcher']), createTrip);
router.get('/trips', auth(['Admin','Dispatcher','Driver','Parent']), listTrips);
router.post('/trips/:id/start', auth(['Admin','Dispatcher','Driver']), startTrip);
router.post('/trips/:id/end', auth(['Admin','Dispatcher','Driver']), endTrip);
router.get('/trips/:id/eta', auth(['Admin','Dispatcher','Driver','Parent']), getETA);

export default router;
