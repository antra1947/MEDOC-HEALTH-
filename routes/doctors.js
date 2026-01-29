const express = require('express');
const { body, validationResult } = require('express-validator');
const Doctor = require('../models/Doctor');
const { getEngineInstance } = require('../services/EngineInstance');
const router = express.Router();

const engine = getEngineInstance();

router.post('/register', [
  body('name').notEmpty().withMessage('Doctor name is required'),
  body('specialization').notEmpty().withMessage('Specialization is required'),
  body('workingHours.start').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid start time format'),
  body('workingHours.end').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid end time format'),
  body('maxCapacity').isInt({ min: 1, max: 20 }).withMessage('Max capacity must be between 1 and 20')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, specialization, workingHours, maxCapacity } = req.body;
  const doctorId = `DOC_${Date.now()}`;
  
  const doctor = new Doctor(doctorId, name, specialization, workingHours, maxCapacity);
  engine.addDoctor(doctor);

  res.status(201).json({
    message: 'Doctor registered successfully',
    doctor: {
      id: doctor.id,
      name: doctor.name,
      specialization: doctor.specialization,
      workingHours: doctor.workingHours,
      maxCapacity: doctor.maxCapacity
    }
  });
});

router.get('/', (req, res) => {
  const doctors = Array.from(engine.doctors.values()).map(doctor => ({
    id: doctor.id,
    name: doctor.name,
    specialization: doctor.specialization,
    workingHours: doctor.workingHours,
    maxCapacity: doctor.maxCapacity,
    currentLoad: doctor.currentLoad
  }));

  res.json({ doctors });
});

router.get('/:doctorId/schedule', (req, res) => {
  const { doctorId } = req.params;
  const doctor = engine.doctors.get(doctorId);

  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }

  const schedule = doctor.getSchedule();
  res.json({ schedule });
});

router.post('/:doctorId/unavailable', [
  body('timeSlot').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid time format')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { doctorId } = req.params;
  const { timeSlot } = req.body;
  const doctor = engine.doctors.get(doctorId);

  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }

  doctor.markUnavailable(timeSlot);
  res.json({ message: 'Time slot marked as unavailable' });
});

router.delete('/:doctorId/unavailable/:timeSlot', (req, res) => {
  const { doctorId, timeSlot } = req.params;
  const doctor = engine.doctors.get(doctorId);

  if (!doctor) {
    return res.status(404).json({ error: 'Doctor not found' });
  }

  doctor.markAvailable(timeSlot);
  res.json({ message: 'Time slot marked as available' });
});

module.exports = router;