const { v4: uuidv4 } = require('uuid');

class Patient {
  constructor(name, age, contactNumber, patientType = 'walk-in') {
    this.id = uuidv4();
    this.name = name;
    this.age = age;
    this.contactNumber = contactNumber;
    this.patientType = patientType;
    this.registrationTime = new Date();
    this.priority = this.calculatePriority();
    this.tokens = [];
    this.visitHistory = [];
  }

  calculatePriority() {
    let priority = 1;
    
    if (this.age >= 65) priority += 2;
    if (this.age <= 5) priority += 3;
    if (this.patientType === 'follow-up') priority += 1;
    if (this.patientType === 'paid') priority += 1;
    
    return Math.min(priority, 5);
  }

  addToken(tokenId, doctorId, timeSlot) {
    this.tokens.push({
      tokenId,
      doctorId,
      timeSlot,
      status: 'active',
      createdAt: new Date()
    });
  }

  cancelToken(tokenId) {
    const token = this.tokens.find(t => t.tokenId === tokenId);
    if (token) {
      token.status = 'cancelled';
      token.cancelledAt = new Date();
      return true;
    }
    return false;
  }

  completeVisit(tokenId, doctorId) {
    const token = this.tokens.find(t => t.tokenId === tokenId);
    if (token) {
      token.status = 'completed';
      token.completedAt = new Date();
      
      this.visitHistory.push({
        doctorId,
        visitDate: new Date(),
        tokenId
      });
      return true;
    }
    return false;
  }

  getActiveTokens() {
    return this.tokens.filter(t => t.status === 'active');
  }

  hasActiveTokenForDoctor(doctorId) {
    return this.tokens.some(t => t.doctorId === doctorId && t.status === 'active');
  }
}

module.exports = Patient;