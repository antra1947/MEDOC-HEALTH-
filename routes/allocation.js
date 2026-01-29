const express = require('express');
const { body, validationResult } = require('express-validator');
const { getEngineInstance } = require('../services/EngineInstance');
const router = express.Router();

const engine = getEngineInstance();

router.post('/emergency', [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('doctorId').notEmpty().withMessage('Doctor ID is required')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { patientId, doctorId } = req.body;
  const result = engine.handleEmergency(patientId, doctorId);

  if (result.success) {
    res.status(201).json({
      message: 'Emergency token allocated successfully',
      data: result.token
    });
  } else {
    res.status(400).json({
      error: result.error
    });
  }
});

router.get('/optimal-slot/:doctorId', (req, res) => {
  const { doctorId } = req.params;
  const { patientPriority, preferredTime } = req.query;

  const priority = parseInt(patientPriority) || 1;
  const slot = engine.findOptimalSlot(doctorId, priority, preferredTime);

  if (slot) {
    res.json({
      optimalSlot: slot,
      message: 'Optimal slot found'
    });
  } else {
    res.status(404).json({
      error: 'No available slots found'
    });
  }
});

router.get('/capacity/:doctorId', (req, res) => {
  const { doctorId } = req.params;
  const doctor = engine.doctors.get(doctorId);

  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }

  const capacityInfo = doctor.slots.map(slot => ({
    timeSlot: slot.time,
    totalCapacity: slot.capacity,
    allocated: slot.allocated,
    available: slot.capacity - slot.allocated,
    utilizationRate: ((slot.allocated / slot.capacity) * 100).toFixed(2) + '%'
  }));

  res.json({
    doctorId: doctor.id,
    doctorName: doctor.name,
    capacityBreakdown: capacityInfo,
    totalCapacity: doctor.slots.reduce((sum, slot) => sum + slot.capacity, 0),
    totalAllocated: doctor.slots.reduce((sum, slot) => sum + slot.allocated, 0)
  });
});

router.post('/reallocate', [
  body('tokenId').notEmpty().withMessage('Token ID is required'),
  body('newTimeSlot').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid time format'),
  body('newDoctorId').optional().notEmpty().withMessage('Doctor ID cannot be empty if provided')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { tokenId, newTimeSlot, newDoctorId } = req.body;
  const token = engine.tokens.get(tokenId);

  if (!token) {
    return res.status(404).json({ error: 'Token not found' });
  }

  const oldDoctor = engine.doctors.get(token.doctorId);
  const newDoctor = engine.doctors.get(newDoctorId || token.doctorId);

  if (!oldDoctor || !newDoctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }

  const availableCapacity = newDoctor.getAvailableCapacity(newTimeSlot);
  if (availableCapacity <= 0) {
    return res.status(400).json({ error: 'No capacity available in the requested slot' });
  }

  oldDoctor.releaseToken(token.timeSlot, tokenId);
  const allocated = newDoctor.allocateToken(newTimeSlot, tokenId, token.priority);

  if (allocated) {
    token.reschedule(newTimeSlot, newDoctorId);
    engine.updateQueuePositions(newDoctor.id, newTimeSlot);

    res.json({
      message: 'Token reallocated successfully',
      token: {
        id: token.id,
        newTimeSlot: token.timeSlot,
        newDoctorId: token.doctorId,
        queuePosition: token.queuePosition
      }
    });
  } else {
    oldDoctor.allocateToken(token.timeSlot, tokenId, token.priority);
    res.status(400).json({ error: 'Failed to reallocate token' });
  }
});

module.exports = router;

router.get('/history', (req, res) => {
  const history = engine.getAllocationHistory();
  res.json(history);
});