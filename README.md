# OPD Token Allocation Engine

A sophisticated backend system for managing hospital OPD token allocation with dynamic capacity management, priority handling, and real-world scenario support.

## Features

- Dynamic token allocation with priority-based queuing
- Multi-source token generation (online, walk-in, phone)
- Emergency insertion capabilities
- Real-time capacity management
- Cancellation and rescheduling support
- Doctor availability management
- Patient priority calculation
- Comprehensive simulation system

## Tech Stack

Node.js

Express.js

In-memory data structures

Thunder Client / REST API testing

## Deployment on render
https://medoc-health.onrender.com


## Quick Start

```bash
npm install
npm start
```

## Server runs on:
http://localhost:3000

## API Endpoints

## Health Check
Endpoint

GET /api/health
Output

{
  "status": "healthy",
  "timestamp": "2026-01-28T17:43:08.356Z",
  "uptime": 576.13
}
outputs--
### Health Check
![Health Check](01_health_check.png)

---

## System Setup (Doctors & Patients)
Endpoint

POST /api/simulation/setup
Output

{
  "message": "Simulation setup completed",
  "doctors": 3,
  "patients": 20,
  "samplePatientId": "ff503d78-ed92-4f43-812d-7273bdd39804"
}

### Simulation Setup
![Simulation Setup](02_simulation_setup.png)

---

## Token Allocation
Endpoint

POST /api/tokens/allocate
Request

{
  "patientId": "ff503d78-ed92-4f43-812d-7273bdd39804",
  "doctorId": "DOC001",
  "preferredTime": "10:00",
  "source": "online"
}

### Token Allocation
![Token Allocation](03_token_allocation.png)


---

## Emergency Token Allocation
Endpoint

POST /api/allocation/emergency
Request

{
  "patientId": "ff503d78-ed92-4f43-812d-7273bdd39804",
  "doctorId": "DOC001"
}

### Emergency Token Allocation
![Emergency Token Allocation](04_emergency_token_allocation.png)

---

## Slot Capacity Status
Endpoint

GET /api/allocation/capacity/DOC001
Output

{
  "doctorId": "DOC001",
  "capacityBreakdown": [
    {
      "timeSlot": "10:00",
      "totalCapacity": 10,
      "allocated": 1,
      "available": 9
    }
  ]
}

### Slot Capacity history
![ Slot Capacity history](05_slot_capacity_status.png)

---

## Token Cancellation
Endpoint

POST /api/tokens/cancel/1
Output

{
  "message": "Token cancelled successfully"
}


### Token cancellation
![ Token cancellation](06_token_cancellation.png)

---

## Allocation History
Endpoint

GET /api/allocation/history
Output

[
  { "action": "ALLOCATED", "tokenId": 1 },
  { "action": "EMERGENCY_INSERT", "tokenId": 2 },
  { "action": "CANCELLED", "tokenId": 1 }
]

### allocation history
![allocation history](07_allocation_history.png)

---

## One Day OPD Simulation
Endpoint

POST /api/simulation/run-day
Output

{
  "message": "Day simulation completed",
  "allocations": [...],
  "emergencies": [...],
  "cancellations": [...]
}

### opd_day_simulation
![opd_day_simulation](08_opd_day_simulation.png)

---


Summary
All backend requirements are implemented and verified using REST API responses.
The system demonstrates real-world OPD scenarios including priority handling, emergency cases, capacity management, and full-day simulation.
