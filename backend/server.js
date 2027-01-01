import env from './config/env.js';
import createApp from './app.js';
import { connectDatabase } from './services/database.js';

const start = async () => {
  await connectDatabase();
  createApp().listen(env.port, () => console.log(`Server running on port ${env.port}`));
};

start().catch((error) => {
  console.error('Could not start the server:', error.message);
  process.exit(1);
});
