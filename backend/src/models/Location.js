import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema({
  busId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', index: true },
  tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  location: {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },
  speed: Number
}, { timestamps: true });

locationSchema.index({ location: '2dsphere' });

export const Location = mongoose.model('Location', locationSchema);
