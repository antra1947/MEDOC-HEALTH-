const express = require('express');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { getEngineInstance } = require('../services/EngineInstance');
const router = express.Router();

const engine = getEngineInstance();

router.post('/setup', (req, res) => {
  const doctors = [
    new Doctor('DOC001', 'Dr. Smith', 'Cardiology', { start: '09:00', end: '17:00' }, 10),
    new Doctor('DOC002', 'Dr. Johnson', 'Neurology', { start: '10:00', end: '16:00' }, 8),
    new Doctor('DOC003', 'Dr. Williams', 'Orthopedics', { start: '09:00', end: '15:00' }, 12)
  ];

  doctors.forEach(doctor => engine.addDoctor(doctor));

  const patients = [];
  for (let i = 1; i <= 20; i++) {
    const patientTypes = ['walk-in', 'online', 'follow-up', 'paid'];
    const ages = [25, 45, 65, 5, 80, 30, 50, 70];
    
    const patient = new Patient(
      `Patient ${i}`,
      ages[i % ages.length],
      `98765432${i.toString().padStart(2, '0')}`,
      patientTypes[i % patientTypes.length]
    );
    
    patients.push(patient);
    engine.addPatient(patient);
  }

  res.json({
    message: 'Simulation setup completed',
    doctors: doctors.length,
    patients: patients.length,
    doctorDetails: doctors.map(d => ({
      id: d.id,
      name: d.name,
      specialization: d.specialization,
      capacity: d.maxCapacity
    })),
    patientIds: patients.map(p => p.id),
    samplePatientId: patients[0].id
  });
});
router.post('/run-day', (req, res) => {
  const results = {
    allocations: [],
    cancellations: [],
    emergencies: [],
    statistics: {}
  };

  const doctorIds = Array.from(engine.doctors.keys());
  const patientIds = Array.from(engine.patients.keys());

  for (let i = 0; i < 15; i++) {
    const randomPatientId = patientIds[Math.floor(Math.random() * patientIds.length)];
    const randomDoctorId = doctorIds[Math.floor(Math.random() * doctorIds.length)];
    
    const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00'];
    const preferredTime = timeSlots[Math.floor(Math.random() * timeSlots.length)];
    
    const allocation = engine.allocateToken(randomPatientId, randomDoctorId, preferredTime);
    results.allocations.push({
      patientId: randomPatientId,
      doctorId: randomDoctorId,
      preferredTime,
      result: allocation
    });
  }

  for (let i = 0; i < 3; i++) {
    const randomPatientId = patientIds[Math.floor(Math.random() * patientIds.length)];
    const randomDoctorId = doctorIds[Math.floor(Math.random() * doctorIds.length)];
    
    const emergency = engine.handleEmergency(randomPatientId, randomDoctorId);
    results.emergencies.push({
      patientId: randomPatientId,
      doctorId: randomDoctorId,
      result: emergency
    });
  }

  results.statistics = {
    totalTokens: engine.tokens.size,
    totalDoctors: engine.doctors.size,
    totalPatients: engine.patients.size,
    successfulAllocations: results.allocations.filter(a => a.result.success).length,
    failedAllocations: results.allocations.filter(a => !a.result.success).length
  };

  res.json({
    message: 'Day simulation completed',
    results
  });
});

module.exports = router;