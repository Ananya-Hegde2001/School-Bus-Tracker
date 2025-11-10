import { getETAForTrip } from '../services/eta.js';

export async function getETA(req, res) {
  try {
    const { id } = req.params; // trip id
    const result = await getETAForTrip(id);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to compute ETA' });
  }
}
