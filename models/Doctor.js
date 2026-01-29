class Doctor {
  constructor(id, name, specialization, workingHours, maxCapacity) {
    this.id = id;
    this.name = name;
    this.specialization = specialization;
    this.workingHours = workingHours;
    this.maxCapacity = maxCapacity;
    this.currentLoad = 0;
    this.slots = this.generateTimeSlots();
    this.unavailableSlots = [];
    this.emergencyBuffer = Math.ceil(maxCapacity * 0.2);
  }

  generateTimeSlots() {
    const slots = [];
    const { start, end } = this.workingHours;
    const startHour = parseInt(start.split(':')[0]);
    const endHour = parseInt(end.split(':')[0]);
    
    for (let hour = startHour; hour < endHour; hour++) {
      slots.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        capacity: this.maxCapacity,
        allocated: 0,
        tokens: []
      });
    }
    return slots;
  }

  getAvailableCapacity(timeSlot) {
    const slot = this.slots.find(s => s.time === timeSlot);
    if (!slot || this.unavailableSlots.includes(timeSlot)) return 0;
    return slot.capacity - slot.allocated;
  }

  allocateToken(timeSlot, tokenId, priority = 'normal') {
    const slot = this.slots.find(s => s.time === timeSlot);
    if (!slot) return false;

    if (priority === 'emergency' && slot.allocated < slot.capacity + this.emergencyBuffer) {
      slot.tokens.push({ tokenId, priority, timestamp: new Date() });
      slot.allocated++;
      return true;
    }

    if (slot.allocated < slot.capacity) {
      slot.tokens.push({ tokenId, priority, timestamp: new Date() });
      slot.allocated++;
      return true;
    }

    return false;
  }

  releaseToken(timeSlot, tokenId) {
    const slot = this.slots.find(s => s.time === timeSlot);
    if (!slot) return false;

    const tokenIndex = slot.tokens.findIndex(t => t.tokenId === tokenId);
    if (tokenIndex !== -1) {
      slot.tokens.splice(tokenIndex, 1);
      slot.allocated--;
      return true;
    }
    return false;
  }

  markUnavailable(timeSlot) {
    if (!this.unavailableSlots.includes(timeSlot)) {
      this.unavailableSlots.push(timeSlot);
    }
  }

  markAvailable(timeSlot) {
    const index = this.unavailableSlots.indexOf(timeSlot);
    if (index !== -1) {
      this.unavailableSlots.splice(index, 1);
    }
  }

  getSchedule() {
    return this.slots.map(slot => ({
      time: slot.time,
      capacity: slot.capacity,
      allocated: slot.allocated,
      available: this.getAvailableCapacity(slot.time),
      isUnavailable: this.unavailableSlots.includes(slot.time)
    }));
  }
}

module.exports = Doctor;