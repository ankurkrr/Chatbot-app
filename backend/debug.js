import axios from 'axios';
import { io } from 'socket.io-client';

const BASE_URL = 'http://localhost:5001';
const socket = io(BASE_URL);

const debugBackend = async () => {
  try {
    console.log('Testing Backend Endpoints...\n');

    // Test Authentication
    console.log('Registering User...');
    const registerRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      username: 'testuser',
      email: 'testuser@example.com',
      password: 'password123',
    });
    console.log('Register Response:', registerRes.data);

    console.log('Logging In...');
    const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'testuser@example.com',
      password: 'password123',
    });
    console.log('Login Response:', loginRes.data);

    const token = loginRes.data.token;

    // Test Users Endpoint
    console.log('Fetching Users...');
    const usersRes = await axios.get(`${BASE_URL}/api/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('Users Response:', usersRes.data);

    // Test Conversations
    console.log('Creating Conversation...');
    const conversationRes = await axios.post(
      `${BASE_URL}/api/conversations`,
      { participants: ['user1_id', 'user2_id'] },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Conversation Response:', conversationRes.data);

    const conversationId = conversationRes.data.conversation._id;

    console.log('Fetching Conversations...');
    const conversationsRes = await axios.get(`${BASE_URL}/api/conversations`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('Conversations Response:', conversationsRes.data);

    // Test Messages
    console.log('Sending Message...');
    const messageRes = await axios.post(
      `${BASE_URL}/api/conversations/${conversationId}/messages`,
      { content: 'Hello, World!' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Message Response:', messageRes.data);

    console.log('Fetching Messages...');
    const messagesRes = await axios.get(
      `${BASE_URL}/api/conversations/${conversationId}/messages`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Messages Response:', messagesRes.data);

    // Test Socket.IO
    console.log('\nTesting Socket.IO...\n');
    socket.emit('join:conversation', conversationId);

    socket.on('message:new', (message) => {
      console.log('New Message Received:', message);
    });

    socket.emit('message:send', {
      conversationId,
      content: 'Hello from Socket.IO!',
      sender: 'user1_id',
    });

    console.log('Socket.IO Test Complete.');
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  } finally {
    socket.disconnect();
  }
};

debugBackend();
