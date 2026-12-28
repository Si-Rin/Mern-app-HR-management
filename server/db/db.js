import mongoose from 'mongoose';

mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

// Throws if the database is unreachable, so the caller can stop instead of serving a broken API.
const connectToDatabase = async (uri = process.env.MONGODB_URI) => {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('MongoDB connected');
};

export default connectToDatabase;
