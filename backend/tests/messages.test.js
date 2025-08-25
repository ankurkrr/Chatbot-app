const request = require('supertest');
const app = require('../server');

describe('Messages Endpoints', () => {
  let token;
  let conversationId;

  beforeAll(async () => {
    // Login to get a valid token
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'password123'
      });
    token = res.body.token;

    // Create a conversation
    const conversationRes = await request(app)
      .post('/api/conversations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        participants: ['user1_id', 'user2_id']
      });
    conversationId = conversationRes.body.conversation.id;
  });

  it('should fetch messages for a conversation', async () => {
    const res = await request(app)
      .get(`/api/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('messages');
  });

  it('should not fetch messages without a token', async () => {
    const res = await request(app)
      .get(`/api/conversations/${conversationId}/messages`);
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('error', 'Access token required');
  });
});
