const request = require('supertest');
const app = require('../server');

describe('OPD Token Allocation System', () => {
  let doctorId, patientId, tokenId;

  beforeAll(async () => {
    const doctorResponse = await request(app)
      .post('/api/doctors/register')
      .send({
        name: 'Dr. Test',
        specialization: 'Cardiology',
        workingHours: { start: '09:00', end: '17:00' },
        maxCapacity: 10
      });
    
    doctorId = doctorResponse.body.doctor.id;

    const patientResponse = await request(app)
      .post('/api/patients/register')
      .send({
        name: 'Test Patient',
        age: 30,
        contactNumber: '9876543210',
        patientType: 'online'
      });
    
    patientId = patientResponse.body.patient.id;
  });

  test('should allocate token successfully', async () => {
    const response = await request(app)
      .post('/api/tokens/allocate')
      .send({
        patientId,
        doctorId,
        preferredTime: '10:00',
        source: 'online'
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('id');
    tokenId = response.body.data.id;
  });

  test('should get token details', async () => {
    const response = await request(app)
      .get(`/api/tokens/${tokenId}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(tokenId);
    expect(response.body.patientId).toBe(patientId);
    expect(response.body.doctorId).toBe(doctorId);
  });

  test('should get doctor schedule', async () => {
    const response = await request(app)
      .get(`/api/doctors/${doctorId}/schedule`);

    expect(response.status).toBe(200);
    expect(response.body.schedule).toBeInstanceOf(Array);
    expect(response.body.schedule.length).toBeGreaterThan(0);
  });

  test('should cancel token', async () => {
    const response = await request(app)
      .post(`/api/tokens/cancel/${tokenId}`)
      .send({ reason: 'test_cancellation' });

    expect(response.status).toBe(200);
    expect(response.body.message).toContain('cancelled');
  });

  test('should handle emergency allocation', async () => {
    const response = await request(app)
      .post('/api/allocation/emergency')
      .send({
        patientId,
        doctorId
      });

    expect(response.status).toBe(201);
    expect(response.body.data.priority).toBe('emergency');
  });

  test('should setup simulation', async () => {
    const response = await request(app)
      .post('/api/simulation/setup');

    expect(response.status).toBe(200);
    expect(response.body.doctors).toBeGreaterThan(0);
    expect(response.body.patients).toBeGreaterThan(0);
  });

  test('should run day simulation', async () => {
    const response = await request(app)
      .post('/api/simulation/run-day');

    expect(response.status).toBe(200);
    expect(response.body.results).toHaveProperty('allocations');
    expect(response.body.results).toHaveProperty('statistics');
  });
});