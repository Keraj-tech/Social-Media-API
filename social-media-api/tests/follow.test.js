require('./setup');
const request = require('supertest');
const app = require('../src/app');

const AUTH = '/api/v1/auth';
const USERS = '/api/v1/users';

const userA = { firstName: 'Alice', lastName: 'A', username: 'alice_a', email: 'alice@example.com', password: 'StrongPass1' };
const userB = { firstName: 'Bob', lastName: 'B', username: 'bob_b', email: 'bob@example.com', password: 'StrongPass1' };

const registerAndLogin = async (user) => {
  const res = await request(app).post(`${AUTH}/register`).send(user);
  return { token: res.body.data.accessToken, id: res.body.data.user.id };
};

describe('Follow API', () => {
  it('allows a user to follow another user', async () => {
    const { token: tokenA } = await registerAndLogin(userA);
    const { id: idB } = await registerAndLogin(userB);

    const res = await request(app).post(`${USERS}/${idB}/follow`).set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(201);
  });

  it('prevents a user from following themselves', async () => {
    const { token: tokenA, id: idA } = await registerAndLogin(userA);
    const res = await request(app).post(`${USERS}/${idA}/follow`).set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(400);
  });

  it('prevents following the same user twice', async () => {
    const { token: tokenA } = await registerAndLogin(userA);
    const { id: idB } = await registerAndLogin(userB);

    await request(app).post(`${USERS}/${idB}/follow`).set('Authorization', `Bearer ${tokenA}`);
    const res = await request(app).post(`${USERS}/${idB}/follow`).set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(409);
  });

  it('allows unfollowing a followed user', async () => {
    const { token: tokenA } = await registerAndLogin(userA);
    const { id: idB } = await registerAndLogin(userB);

    await request(app).post(`${USERS}/${idB}/follow`).set('Authorization', `Bearer ${tokenA}`);
    const res = await request(app).delete(`${USERS}/${idB}/unfollow`).set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
  });
});
