require('./setup');
const request = require('supertest');
const app = require('../src/app');

const AUTH = '/api/v1/auth';
const POSTS = '/api/v1/posts';

const userA = { firstName: 'Alice', lastName: 'A', username: 'alice_a', email: 'alice@example.com', password: 'StrongPass1' };
const userB = { firstName: 'Bob', lastName: 'B', username: 'bob_b', email: 'bob@example.com', password: 'StrongPass1' };

const registerAndLogin = async (user) => {
  const res = await request(app).post(`${AUTH}/register`).send(user);
  return { token: res.body.data.accessToken, id: res.body.data.user.id };
};

describe('Posts API', () => {
  it('creates a post for an authenticated user', async () => {
    const { token } = await registerAndLogin(userA);
    const res = await request(app)
      .post(POSTS)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'Hello world! #firstpost' });

    expect(res.status).toBe(201);
    expect(res.body.data.post.content).toBe('Hello world! #firstpost');
    expect(res.body.data.post.hashtags).toContain('firstpost');
  });

  it('rejects post creation without auth', async () => {
    const res = await request(app).post(POSTS).send({ content: 'No auth' });
    expect(res.status).toBe(401);
  });

  it('prevents editing another user\'s post', async () => {
    const { token: tokenA } = await registerAndLogin(userA);
    const { token: tokenB } = await registerAndLogin(userB);

    const createRes = await request(app)
      .post(POSTS)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ content: 'Alice post' });
    const postId = createRes.body.data.post._id || createRes.body.data.post.id;

    const editRes = await request(app)
      .put(`${POSTS}/${postId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ content: 'Hacked!' });

    expect(editRes.status).toBe(403);
  });

  it('prevents liking the same post twice', async () => {
    const { token } = await registerAndLogin(userA);
    const createRes = await request(app)
      .post(POSTS)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'Like me' });
    const postId = createRes.body.data.post._id || createRes.body.data.post.id;

    const firstLike = await request(app).post(`${POSTS}/${postId}/like`).set('Authorization', `Bearer ${token}`);
    expect(firstLike.status).toBe(200);

    const secondLike = await request(app).post(`${POSTS}/${postId}/like`).set('Authorization', `Bearer ${token}`);
    expect(secondLike.status).toBe(409);
  });

  it('adds and lists comments on a post', async () => {
    const { token } = await registerAndLogin(userA);
    const createRes = await request(app)
      .post(POSTS)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'Comment test' });
    const postId = createRes.body.data.post._id || createRes.body.data.post.id;

    const commentRes = await request(app)
      .post(`${POSTS}/${postId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ comment: 'Nice post!' });
    expect(commentRes.status).toBe(201);

    const listRes = await request(app).get(`${POSTS}/${postId}/comments`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.comments.length).toBe(1);
  });
});
