import mongoose from 'mongoose';
import env from './config/env.js';
import createApp from './app.js';

const start = async () => {
  await mongoose.connect(env.mongoUri);
  if (env.demo.enabled && mongoose.connection.name === env.demo.dbName) {
    throw new Error('DEMO_DB_NAME must be different from the main database.');
  }
  createApp().listen(env.port, () => console.log(`Server running on port ${env.port}`));
};

start().catch((error) => {
  console.error('Could not start the server:', error.message);
  process.exit(1);
});
