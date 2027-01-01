// Entry point on Vercel, where the app runs on demand instead of listening on a port.
import createApp from './app.js';
import { connectDatabase } from './services/database.js';

const app = createApp();

export default async (req, res) => {
  try {
    await connectDatabase();
  } catch (error) {
    console.error('Could not connect to the database:', error.message);
    res.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ message: 'The service is starting. Please try again in a moment.' }));
    return;
  }
  app(req, res);
};
