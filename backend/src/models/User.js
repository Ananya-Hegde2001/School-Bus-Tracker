import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  phone: { type: String },
  role: { type: String, enum: ['Admin', 'Dispatcher', 'Driver', 'Parent'], required: true },
  passwordHash: { type: String, required: true },
  assignedBus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus' }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
