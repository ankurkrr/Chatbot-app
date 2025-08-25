import mongoose from 'mongoose';


const UserSchema = new mongoose.Schema({
name: { type: String, required: true },
email: { type: String, required: true, unique: true, index: true },
passwordHash: { type: String, required: true },
avatarUrl: { type: String },
online: { type: Boolean, default: false },
lastSeen: { type: Date, default: null }
}, { timestamps: true });


export default mongoose.model('User', UserSchema);
