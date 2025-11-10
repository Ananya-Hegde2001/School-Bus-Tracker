import mongoose from 'mongoose';

const busSchema = new mongoose.Schema({
  name: { type: String, required: true },
  plateNumber: { type: String, required: true, unique: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  activeTripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  status: { type: String, enum: ['idle', 'on-trip', 'maintenance'], default: 'idle' }
}, { timestamps: true });

export const Bus = mongoose.model('Bus', busSchema);
