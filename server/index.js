import mongoose from 'mongoose';
import { assertEnv } from './config.js';
import connectToDatabase from './db/db.js';
import createApp from './app.js';

try {
    assertEnv();
    await connectToDatabase();
} catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
}

const port = process.env.PORT || 3100;
const server = createApp().listen(port, () => console.log(`Server is running on port ${port}`));

for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => mongoose.disconnect().then(() => process.exit(0))));
}
