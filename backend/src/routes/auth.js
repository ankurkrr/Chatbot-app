import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { authRequired, signJwt } from '../middleware/auth.js';

const router = Router();


router.post('/register', async (req, res) => {
try {
const { name, email, password, avatarUrl } = req.body;
if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
const exists = await User.findOne({ email });
if (exists) return res.status(409).json({ error: 'Email already in use' });
const passwordHash = await bcrypt.hash(password, 10);
const user = await User.create({ name, email, passwordHash, avatarUrl });
const token = signJwt(user);
res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl }, token });
} catch (e) {
console.error(e);
res.status(500).json({ error: 'Registration failed' });
}
});


router.post('/login', async (req, res) => {
try {
const { email, password } = req.body;
const user = await User.findOne({ email });
if (!user) return res.status(401).json({ error: 'Invalid credentials' });
const ok = await bcrypt.compare(password, user.passwordHash);
if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
const token = signJwt(user);
res.json({ user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl }, token });
} catch (e) {
console.error(e);
res.status(500).json({ error: 'Login failed' });
}
});

router.get("/user", authRequired, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
