const { v4: uuidv4 } = require('uuid');
const moment = require('moment');

class Token {
  constructor(patientId, doctorId, timeSlot, source = 'online') {
    this.id = uuidv4();
    this.patientId = patientId;
    this.doctorId = doctorId;
    this.timeSlot = timeSlot;
    this.source = source;
    this.status = 'allocated';
    this.priority = 'normal';
    this.createdAt = new Date();
    this.estimatedWaitTime = 0;
    this.actualWaitTime = null;
    this.queuePosition = 0;
  }

  updateStatus(newStatus) {
    this.status = newStatus;
    this.updatedAt = new Date();
    
    if (newStatus === 'completed') {
      this.completedAt = new Date();
      this.actualWaitTime = moment(this.completedAt).diff(moment(this.createdAt), 'minutes');
    }
  }

  setPriority(priority) {
    this.priority = priority;
    this.updatedAt = new Date();
  }

  updateQueuePosition(position) {
    this.queuePosition = position;
    this.estimatedWaitTime = position * 15;
  }

  cancel(reason = 'patient_request') {
    this.status = 'cancelled';
    this.cancelledAt = new Date();
    this.cancellationReason = reason;
  }

  reschedule(newTimeSlot, newDoctorId = null) {
    this.previousTimeSlot = this.timeSlot;
    this.timeSlot = newTimeSlot;
    
    if (newDoctorId) {
      this.previousDoctorId = this.doctorId;
      this.doctorId = newDoctorId;
    }
    
    this.rescheduledAt = new Date();
    this.status = 'rescheduled';
  }

  isExpired() {
    const slotTime = moment(this.timeSlot, 'HH:mm');
    const currentTime = moment();
    return currentTime.isAfter(slotTime.add(30, 'minutes'));
  }

  getWaitingTime() {
    if (this.status === 'completed' && this.actualWaitTime) {
      return this.actualWaitTime;
    }
    return moment().diff(moment(this.createdAt), 'minutes');
  }
}

module.exports = Token;