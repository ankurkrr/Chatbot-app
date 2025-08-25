const request = require('supertest');
const app = require('../server');

describe('User Endpoints', () => {
  let token;

  beforeAll(async () => {
    // Login to get a valid token
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'password123'
      });
    token = res.body.token;
  });

  it('should fetch all users', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('users');
  });

  it('should not fetch users without a token', async () => {
    const res = await request(app)
      .get('/api/users');
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('error', 'Access token required');
  });
});
