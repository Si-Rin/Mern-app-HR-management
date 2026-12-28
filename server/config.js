import 'dotenv/config';

export function assertEnv() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required (see .env.example)');
    if (!process.env.JWT_KEY || process.env.JWT_KEY.length < 32) {
        throw new Error('JWT_KEY is required and must be at least 32 characters (see .env.example)');
    }
}
