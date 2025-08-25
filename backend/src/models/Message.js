import mongoose from 'mongoose';


const MessageSchema = new mongoose.Schema({
conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
body: { type: String, required: true },
status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent', index: true },
deliveredAt: { type: Date, default: null },
readAt: { type: Date, default: null }
}, { timestamps: true });


MessageSchema.index({ conversation: 1, createdAt: -1 });


export default mongoose.model('Message', MessageSchema);