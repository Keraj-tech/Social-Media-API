require('./setup');
const request = require('supertest');
const app = require('../src/app');

const API = '/api/v1/auth';

const sampleUser = {
  firstName: 'Jane',
  lastName: 'Doe',
  username: 'jane_doe',
  email: 'jane@example.com',
  password: 'StrongPass1',
};

describe('Auth API', () => {
  it('registers a new user', async () => {
    const res = await request(app).post(`${API}/register`).send(sampleUser);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(sampleUser.email);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate registration', async () => {
    await request(app).post(`${API}/register`).send(sampleUser);
    const res = await request(app).post(`${API}/register`).send(sampleUser);
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects registration with weak password', async () => {
    const res = await request(app)
      .post(`${API}/register`)
      .send({ ...sampleUser, email: 'weak@example.com', username: 'weakuser', password: 'weak' });
    expect(res.status).toBe(422);
  });

  it('logs in an existing user', async () => {
    await request(app).post(`${API}/register`).send(sampleUser);
    const res = await request(app).post(`${API}/login`).send({
      email: sampleUser.email,
      password: sampleUser.password,
    });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
  });

  it('rejects login with wrong password', async () => {
    await request(app).post(`${API}/register`).send(sampleUser);
    const res = await request(app).post(`${API}/login`).send({
      email: sampleUser.email,
      password: 'WrongPassword1',
    });
    expect(res.status).toBe(401);
  });

  it('returns the current user for /me when authenticated', async () => {
    const registerRes = await request(app).post(`${API}/register`).send(sampleUser);
    const token = registerRes.body.data.accessToken;

    const res = await request(app).get(`${API}/me`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.username).toBe(sampleUser.username);
  });

  it('rejects /me without a token', async () => {
    const res = await request(app).get(`${API}/me`);
    expect(res.status).toBe(401);
  });
});
