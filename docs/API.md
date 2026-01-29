# OPD Token Allocation Engine API Documentation

## Overview
This API provides comprehensive token allocation management for hospital OPD systems with dynamic capacity handling, priority-based queuing, and real-world scenario support.

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently, no authentication is required. In production, implement JWT or API key authentication.

## Token Management Endpoints

### Allocate Token
**POST** `/tokens/allocate`

Allocates a new token for a patient with a specific doctor.

**Request Body:**
```json
{
  "patientId": "string (required)",
  "doctorId": "string (required)", 
  "preferredTime": "string (optional, HH:mm format)",
  "source": "string (optional: online|walk-in|phone)"
}
```

**Response:**
```json
{
  "message": "Token allocated successfully",
  "data": {
    "id": "token_uuid",
    "timeSlot": "10:00",
    "queuePosition": 3,
    "estimatedWaitTime": 45,
    "priority": "normal"
  }
}
```

### Cancel Token
**POST** `/tokens/cancel/:tokenId`

Cancels an existing token.

**Request Body:**
```json
{
  "reason": "string (optional)"
}
```

### Get Token Details
**GET** `/tokens/:tokenId`

Retrieves detailed information about a specific token.

**Response:**
```json
{
  "id": "token_uuid",
  "patientId": "patient_uuid",
  "doctorId": "doctor_id",
  "timeSlot": "10:00",
  "status": "allocated",
  "priority": "normal",
  "queuePosition": 3,
  "estimatedWaitTime": 45,
  "createdAt": "2024-01-15T10:00:00Z"
}
```

## Doctor Management Endpoints

### Register Doctor
**POST** `/doctors/register`

Registers a new doctor in the system.

**Request Body:**
```json
{
  "name": "string (required)",
  "specialization": "string (required)",
  "workingHours": {
    "start": "09:00",
    "end": "17:00"
  },
  "maxCapacity": 10
}
```

### Get All Doctors
**GET** `/doctors`

Returns list of all registered doctors.

### Get Doctor Schedule
**GET** `/doctors/:doctorId/schedule`

Returns the current schedule and availability for a specific doctor.

**Response:**
```json
{
  "schedule": [
    {
      "time": "09:00",
      "capacity": 10,
      "allocated": 7,
      "available": 3,
      "isUnavailable": false
    }
  ]
}
```

## Patient Management Endpoints

### Register Patient
**POST** `/patients/register`

Registers a new patient in the system.

**Request Body:**
```json
{
  "name": "string (required)",
  "age": "number (required, 0-120)",
  "contactNumber": "string (required, 10 digits)",
  "patientType": "string (optional: walk-in|online|follow-up|paid)"
}
```

### Get Patient Details
**GET** `/patients/:patientId`

Returns detailed patient information including priority and active tokens.

## Allocation Engine Endpoints

### Emergency Allocation
**POST** `/allocation/emergency`

Handles emergency token allocation with highest priority.

**Request Body:**
```json
{
  "patientId": "string (required)",
  "doctorId": "string (required)"
}
```

### Find Optimal Slot
**GET** `/allocation/optimal-slot/:doctorId?patientPriority=1&preferredTime=10:00`

Finds the optimal time slot for a patient based on priority and preferences.

### Get Capacity Information
**GET** `/allocation/capacity/:doctorId`

Returns detailed capacity breakdown for a doctor's schedule.

## Simulation Endpoints

### Setup Simulation
**POST** `/simulation/setup`

Creates test doctors and patients for system demonstration.

### Run Day Simulation
**POST** `/simulation/run-day`

Simulates a full day of operations with random allocations, cancellations, and emergencies.

## Error Handling

All endpoints return appropriate HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 404: Not Found
- 500: Internal Server Error

Error responses follow this format:
```json
{
  "error": "Error message description"
}
```

## Priority System

Patient priority is calculated based on:
- Age (65+ gets +2 points, 5 and under gets +3 points)
- Patient type (follow-up +1, paid +1)
- Maximum priority is 5

## Queue Management

Tokens are ordered by:
1. Priority level (emergency > high > normal)
2. Registration timestamp (first-come-first-served within same priority)

## Capacity Management

- Each doctor has configurable maximum capacity per time slot
- Emergency buffer allows exceeding normal capacity by 20%
- Real-time availability tracking
- Support for marking time slots unavailable