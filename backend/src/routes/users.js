import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import User from '../models/User.js';


const router = Router();


router.get('/', authRequired, async (req, res) => {
const me = req.user.id;
const users = await User.find({ _id: { $ne: me } }, { passwordHash: 0 }).sort({ online: -1, name: 1 });
res.json(users.map(u => ({ id: u._id, name: u.name, email: u.email, avatarUrl: u.avatarUrl, online: u.online, lastSeen: u.lastSeen })));
});


export default router;