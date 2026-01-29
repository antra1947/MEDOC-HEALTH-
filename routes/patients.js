const express = require('express');
const { body, validationResult } = require('express-validator');
const Patient = require('../models/Patient');
const { getEngineInstance } = require('../services/EngineInstance');
const router = express.Router();

const engine = getEngineInstance();

router.post('/register', [
  body('name').notEmpty().withMessage('Patient name is required'),
  body('age').isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120'),
  body('contactNumber').matches(/^[0-9]{10}$/).withMessage('Contact number must be 10 digits'),
  body('patientType').optional().isIn(['walk-in', 'online', 'follow-up', 'paid']).withMessage('Invalid patient type')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, age, contactNumber, patientType } = req.body;
  const patient = new Patient(name, age, contactNumber, patientType);
  
  engine.addPatient(patient);

  res.status(201).json({
    message: 'Patient registered successfully',
    patient: {
      id: patient.id,
      name: patient.name,
      age: patient.age,
      contactNumber: patient.contactNumber,
      patientType: patient.patientType,
      priority: patient.priority
    }
  });
});

router.get('/:patientId', (req, res) => {
  const { patientId } = req.params;
  const patient = engine.patients.get(patientId);

  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  res.json({
    id: patient.id,
    name: patient.name,
    age: patient.age,
    contactNumber: patient.contactNumber,
    patientType: patient.patientType,
    priority: patient.priority,
    registrationTime: patient.registrationTime,
    activeTokens: patient.getActiveTokens().length,
    visitHistory: patient.visitHistory.length
  });
});

router.get('/:patientId/history', (req, res) => {
  const { patientId } = req.params;
  const patient = engine.patients.get(patientId);

  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  res.json({
    visitHistory: patient.visitHistory,
    tokens: patient.tokens
  });
});

router.put('/:patientId', [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('contactNumber').optional().matches(/^[0-9]{10}$/).withMessage('Contact number must be 10 digits'),
  body('patientType').optional().isIn(['walk-in', 'online', 'follow-up', 'paid']).withMessage('Invalid patient type')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { patientId } = req.params;
  const patient = engine.patients.get(patientId);

  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  const { name, contactNumber, patientType } = req.body;
  
  if (name) patient.name = name;
  if (contactNumber) patient.contactNumber = contactNumber;
  if (patientType) {
    patient.patientType = patientType;
    patient.priority = patient.calculatePriority();
  }

  res.json({
    message: 'Patient updated successfully',
    patient: {
      id: patient.id,
      name: patient.name,
      age: patient.age,
      contactNumber: patient.contactNumber,
      patientType: patient.patientType,
      priority: patient.priority
    }
  });
});

module.exports = router;