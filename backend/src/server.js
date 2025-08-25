import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import './config/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import conversationRoutes from './routes/conversations.js';
import { attachSocket } from './sockets/index.js';


dotenv.config();


const app = express();
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || '').split(',').map(s => s.trim()), credentials: true }));
app.use(express.json());


// Middleware to handle JSON parsing errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  next();
});


app.get('/', (_, res) => res.json({ ok: true, service: 'chat-backend' }));
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/conversations', conversationRoutes);


const server = http.createServer(app);
const io = new Server(server, {
cors: { origin: (process.env.CLIENT_ORIGIN || '').split(',').map(s => s.trim()), credentials: true }
});


attachSocket(io);


const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`API + Socket listening on :${PORT}`));