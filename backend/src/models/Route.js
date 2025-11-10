import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema({
  name: String,
  lat: Number,
  lng: Number,
  sequence: Number
}, { _id: false });

const routeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  stops: [stopSchema]
}, { timestamps: true });

export const Route = mongoose.model('Route', routeSchema);
