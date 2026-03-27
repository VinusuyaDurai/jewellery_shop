import express from 'express';
import Appointment from '../models/Appointment.js';
import { requireAdmin, requireUser } from '../middleware/auth.js';

const router = express.Router();

function appointmentResponse(doc) {
  const item = doc.toObject ? doc.toObject() : doc;
  return {
    ...item,
    id: item._id.toString(),
    _id: item._id.toString(),
    user: item.user && item.user._id
      ? { _id: item.user._id.toString(), name: item.user.name || '', email: item.user.email || '' }
      : item.user?.toString?.() || item.user,
  };
}

router.post('/', requireUser, async (req, res) => {
  const { type = '', date = '', timeSlot = '', name = '', phone = '', email = '', notes = '' } = req.body;
  if (!type || !date || !timeSlot || !name || !phone) {
    return res.status(400).json({ message: 'Type, date, time slot, name and phone are required' });
  }
  if (!['store-visit', 'video-call'].includes(type)) {
    return res.status(400).json({ message: 'Invalid appointment type' });
  }

  const created = await Appointment.create({
    user: req.authUser.userId,
    type,
    date: String(date),
    timeSlot: String(timeSlot),
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: String(email).trim(),
    notes: String(notes || '').trim(),
    status: 'pending',
  });

  return res.status(201).json(appointmentResponse(created));
});

router.get('/my', requireUser, async (req, res) => {
  const docs = await Appointment.find({ user: req.authUser.userId }).sort({ createdAt: -1 }).lean();
  return res.json(docs.map((item) => ({ ...item, id: item._id.toString(), _id: item._id.toString() })));
});

router.get('/admin', requireAdmin, async (req, res) => {
  const docs = await Appointment.find().populate('user', 'name email').sort({ createdAt: -1 });
  return res.json(docs.map(appointmentResponse));
});

router.put('/:id/status', requireAdmin, async (req, res) => {
  const { status = '', videoCallLink = '' } = req.body;
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const updated = await Appointment.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        status,
        ...(videoCallLink !== undefined ? { videoCallLink: String(videoCallLink || '').trim() } : {}),
      },
    },
    { new: true }
  ).populate('user', 'name email');

  if (!updated) return res.status(404).json({ message: 'Appointment not found' });
  return res.json(appointmentResponse(updated));
});

export default router;
