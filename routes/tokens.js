const express = require('express');
const { body, validationResult } = require('express-validator');
const { getEngineInstance } = require('../services/EngineInstance');
const router = express.Router();

const engine = getEngineInstance();

router.post('/allocate', [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('doctorId').notEmpty().withMessage('Doctor ID is required'),
  body('preferredTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid time format'),
  body('source').optional().isIn(['online', 'walk-in', 'phone']).withMessage('Invalid source')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { patientId, doctorId, preferredTime, source } = req.body;
  const result = engine.allocateToken(patientId, doctorId, preferredTime, source);

  if (result.success) {
    res.status(201).json({
      message: 'Token allocated successfully',
      data: result.token
    });
  } else {
    res.status(400).json({
      error: result.error
    });
  }
});

router.post('/cancel/:tokenId', (req, res) => {
  const { tokenId } = req.params;
  const { reason } = req.body;

  const result = engine.handleCancellation(tokenId, reason);

  if (result.success) {
    res.json({
      message: result.message
    });
  } else {
    res.status(400).json({
      error: result.error
    });
  }
});

router.get('/:tokenId', (req, res) => {
  const { tokenId } = req.params;
  const token = engine.tokens.get(tokenId);

  if (!token) {
    return res.status(404).json({ error: 'Token not found' });
  }

  res.json({
    id: token.id,
    patientId: token.patientId,
    doctorId: token.doctorId,
    timeSlot: token.timeSlot,
    status: token.status,
    priority: token.priority,
    queuePosition: token.queuePosition,
    estimatedWaitTime: token.estimatedWaitTime,
    createdAt: token.createdAt
  });
});

router.get('/patient/:patientId', (req, res) => {
  const { patientId } = req.params;
  const patient = engine.patients.get(patientId);

  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  const activeTokens = patient.getActiveTokens().map(tokenRef => {
    const token = engine.tokens.get(tokenRef.tokenId);
    return {
      id: token.id,
      doctorId: token.doctorId,
      timeSlot: token.timeSlot,
      status: token.status,
      priority: token.priority,
      queuePosition: token.queuePosition,
      estimatedWaitTime: token.estimatedWaitTime
    };
  });

  res.json({ activeTokens });
});

module.exports = router;