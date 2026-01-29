module.exports = {
  PATIENT_TYPES: {
    WALK_IN: 'walk-in',
    ONLINE: 'online',
    FOLLOW_UP: 'follow-up',
    PAID: 'paid'
  },

  TOKEN_SOURCES: {
    ONLINE: 'online',
    WALK_IN: 'walk-in',
    PHONE: 'phone',
    EMERGENCY: 'emergency'
  },

  TOKEN_STATUS: {
    ALLOCATED: 'allocated',
    ACTIVE: 'active',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    RESCHEDULED: 'rescheduled',
    EXPIRED: 'expired'
  },

  PRIORITY_LEVELS: {
    NORMAL: 'normal',
    HIGH: 'high',
    EMERGENCY: 'emergency'
  },

  DEFAULT_SETTINGS: {
    MAX_CAPACITY_PER_SLOT: 15,
    SLOT_DURATION_MINUTES: 60,
    AVERAGE_CONSULTATION_TIME: 15,
    EMERGENCY_BUFFER_PERCENTAGE: 20,
    CANCELLATION_PENALTY_MINUTES: 30
  },

  TIME_SLOTS: {
    MORNING: ['09:00', '10:00', '11:00', '12:00'],
    AFTERNOON: ['13:00', '14:00', '15:00', '16:00'],
    EVENING: ['17:00', '18:00', '19:00', '20:00']
  },

  SPECIALIZATIONS: [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Dermatology',
    'Gynecology',
    'Psychiatry',
    'Ophthalmology',
    'ENT',
    'General Medicine'
  ],

  ERROR_MESSAGES: {
    PATIENT_NOT_FOUND: 'Patient not found',
    DOCTOR_NOT_FOUND: 'Doctor not found',
    TOKEN_NOT_FOUND: 'Token not found',
    NO_AVAILABLE_SLOTS: 'No available slots',
    INVALID_TIME_FORMAT: 'Invalid time format',
    DUPLICATE_TOKEN: 'Patient already has active token for this doctor',
    CAPACITY_EXCEEDED: 'Slot capacity exceeded',
    INVALID_PATIENT_TYPE: 'Invalid patient type',
    INVALID_PRIORITY: 'Invalid priority level'
  },

  SUCCESS_MESSAGES: {
    TOKEN_ALLOCATED: 'Token allocated successfully',
    TOKEN_CANCELLED: 'Token cancelled successfully',
    TOKEN_RESCHEDULED: 'Token rescheduled successfully',
    PATIENT_REGISTERED: 'Patient registered successfully',
    DOCTOR_REGISTERED: 'Doctor registered successfully',
    SLOT_MARKED_UNAVAILABLE: 'Time slot marked as unavailable',
    SLOT_MARKED_AVAILABLE: 'Time slot marked as available'
  }
};