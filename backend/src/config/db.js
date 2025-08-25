import mongoose from 'mongoose';
import dotenv from 'dotenv';


dotenv.config();


const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('MONGODB_URI missing');


mongoose.set('strictQuery', true);


mongoose.connect(uri).then(() => {
console.log('MongoDB connected');
}).catch(err => {
console.error('MongoDB connection error', err);
process.exit(1);
});