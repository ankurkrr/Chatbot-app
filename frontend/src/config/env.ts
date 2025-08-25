// Environment configuration for the chat app
export const ENV = {
  // Update these URLs to match your Node.js backend
  API_BASE_URL: __DEV__ 
    ? 'http://localhost:5001'  // Development backend URL
    : 'https://your-production-backend.com', // Production backend URL
    
  SOCKET_URL: __DEV__ 
    ? 'http://localhost:5001'  // Development Socket.IO URL
    : 'https://your-production-backend.com', // Production Socket.IO URL
};

export default ENV;
