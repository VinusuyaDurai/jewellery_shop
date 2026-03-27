import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['store-visit', 'video-call'], required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
    videoCallLink: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
