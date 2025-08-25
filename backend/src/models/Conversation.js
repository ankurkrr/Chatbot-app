import mongoose from 'mongoose';


const ConversationSchema = new mongoose.Schema({
participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
lastMessage: { type: String, default: '' },
lastMessageAt: { type: Date, default: null },
unreadCounts: { type: Map, of: Number, default: {} }
}, { timestamps: true });


// Ensure 1:1 conversation uniqueness (store sorted participants)
ConversationSchema.pre('save', function(next) {
if (this.participants && this.participants.length === 2) {
const [a, b] = this.participants.map(p => p.toString()).sort();
this.participants = [a, b];
}
next();
});
ConversationSchema.index({ participants: 1 }, { unique: true });


export default mongoose.model('Conversation', ConversationSchema);