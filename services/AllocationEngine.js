const moment = require('moment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Token = require('../models/Token');

class AllocationEngine {
  constructor() {
    this.doctors = new Map();
    this.patients = new Map();
    this.tokens = new Map();
    this.allocationHistory = [];
    this.tokenCounter = 1;
  }

  addDoctor(doctor) {
    this.doctors.set(doctor.id, doctor);
  }

  addPatient(patient) {
    this.patients.set(patient.id, patient);
  }

  findOptimalSlot(doctorId, patientPriority, preferredTime = null) {
    const doctor = this.doctors.get(doctorId);
    if (!doctor) return null;

    const availableSlots = doctor.getSchedule()
      .filter(slot => slot.available > 0 && !slot.isUnavailable)
      .sort((a, b) => {
        if (preferredTime) {
          const aDiff = Math.abs(moment(a.time, 'HH:mm').diff(moment(preferredTime, 'HH:mm'), 'minutes'));
          const bDiff = Math.abs(moment(b.time, 'HH:mm').diff(moment(preferredTime, 'HH:mm'), 'minutes'));
          return aDiff - bDiff;
        }
        return moment(a.time, 'HH:mm').diff(moment(b.time, 'HH:mm'));
      });

    return availableSlots.length > 0 ? availableSlots[0] : null;
  }

  allocateToken(patientId, doctorId, preferredTime = null, source = 'online') {
    const doctor = this.doctors.get(doctorId);
    const patient = this.patients.get(patientId);

    if (!doctor || !patient) {
      return { success: false, error: 'Doctor or patient not found' };
    }

    const slot = this.findOptimalSlot(doctorId, patient.priority, preferredTime);
    if (!slot) {
      return { success: false, error: 'No available slots found' };
    }

    const token = new Token(patientId, doctorId, slot.time, source);
    token.id = this.tokenCounter++;
    token.priority = patient.priority;
    
    const allocated = doctor.allocateToken(slot.time, token.id, 'normal');
    if (!allocated) {
      return { success: false, error: 'Failed to allocate slot' };
    }

    this.tokens.set(token.id, token);
    patient.addToken(token.id, doctorId, slot.time);
    
    this.updateQueuePositions(doctorId, slot.time);
    
    this.allocationHistory.push({
      action: 'ALLOCATED',
      tokenId: token.id,
      time: new Date().toISOString()
    });

    return {
      success: true,
      token: {
        id: token.id,
        patientId: token.patientId,
        doctorId: token.doctorId,
        slotTime: token.timeSlot,
        source: token.source,
        priority: token.priority,
        status: token.status,
        createdAt: token.createdAt.toISOString()
      }
    };
  }

  handleEmergency(patientId, doctorId) {
    const doctor = this.doctors.get(doctorId);
    const patient = this.patients.get(patientId);

    if (!doctor || !patient) {
      return { success: false, error: 'Doctor or patient not found' };
    }

    
    const availableSlots = doctor.getSchedule()
      .filter(slot => slot.available > 0 || slot.allocated < slot.capacity + doctor.emergencyBuffer)
      .sort((a, b) => moment(a.time, 'HH:mm').diff(moment(b.time, 'HH:mm')));

    if (availableSlots.length === 0) {
      return { success: false, error: 'No emergency slots available' };
    }

    const emergencySlot = availableSlots[0];
    const token = new Token(patientId, doctorId, emergencySlot.time, 'emergency');
    token.id = this.tokenCounter++;
    token.priority = 5; // Highest priority
    
    const allocated = doctor.allocateToken(emergencySlot.time, token.id, 'emergency');
    if (!allocated) {
      return { success: false, error: 'Failed to allocate emergency slot' };
    }

    this.tokens.set(token.id, token);
    patient.addToken(token.id, doctorId, emergencySlot.time);
    
    this.updateQueuePositions(doctorId, emergencySlot.time);
    
    this.allocationHistory.push({
      action: 'EMERGENCY_INSERT',
      tokenId: token.id,
      time: new Date().toISOString()
    });

    return {
      success: true,
      token: {
        id: token.id,
        patientId: token.patientId,
        doctorId: token.doctorId,
        slotTime: token.timeSlot,
        source: token.source,
        priority: token.priority,
        status: token.status
      }
    };
  }

  handleCancellation(tokenId, reason = 'patient_request') {
    const token = this.tokens.get(parseInt(tokenId));
    if (!token) {
      return { success: false, error: 'Token not found' };
    }

    const doctor = this.doctors.get(token.doctorId);
    const patient = this.patients.get(token.patientId);

    if (doctor) {
      doctor.releaseToken(token.timeSlot, token.id);
      this.updateQueuePositions(token.doctorId, token.timeSlot);
    }

    if (patient) {
      patient.cancelToken(token.id);
    }

    token.cancel(reason);
    
    this.allocationHistory.push({
      action: 'CANCELLED',
      tokenId: token.id,
      time: new Date().toISOString()
    });

    return {
      success: true,
      message: 'Token cancelled successfully',
      tokenId: token.id
    };
  }

  updateQueuePositions(doctorId, timeSlot) {
    const doctor = this.doctors.get(doctorId);
    if (!doctor) return;

    const slot = doctor.slots.find(s => s.time === timeSlot);
    if (!slot) return;

    // Sort tokens by priority and creation time
    slot.tokens.sort((a, b) => {
      const tokenA = this.tokens.get(a.tokenId);
      const tokenB = this.tokens.get(b.tokenId);
      
      if (tokenA.priority !== tokenB.priority) {
        return tokenB.priority - tokenA.priority; // Higher priority first
      }
      return new Date(tokenA.createdAt) - new Date(tokenB.createdAt); // Earlier creation first
    });

    // Update queue positions
    slot.tokens.forEach((tokenRef, index) => {
      const token = this.tokens.get(tokenRef.tokenId);
      if (token) {
        token.updateQueuePosition(index + 1);
      }
    });
  }

  getSlotStatus(doctorId) {
    const doctor = this.doctors.get(doctorId);
    if (!doctor) return null;

    return {
      doctorId: doctor.id,
      slots: doctor.slots.map(slot => ({
        time: slot.time,
        capacity: slot.capacity,
        available: slot.capacity - slot.allocated,
        tokens: slot.tokens.map(t => t.tokenId)
      }))
    };
  }

  getAllocationHistory() {
    return this.allocationHistory;
  }
}

module.exports = {
  Doctor,
  Patient,
  Token,
  AllocationEngine
};

module.exports = {
  AllocationEngine
};