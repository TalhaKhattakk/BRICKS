import { ZodError } from 'zod';

export const notFound = (req, res) => {
  res.status(404).json({ message: 'Not found' });
};

// The only place errors become responses, so internal details never reach the client.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof ZodError) {
    return res.status(400).json({ message: error.issues[0]?.message || 'Invalid data' });
  }
  if (error.name === 'ValidationError') {
    const first = Object.values(error.errors || {})[0];
    return res.status(400).json({ message: first?.message || 'Invalid data' });
  }
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid data' });
  if (error.code === 11000) {
    return res.status(409).json({ message: 'A record with this ID already exists' });
  }
  if (error.status >= 400 && error.status < 500) {
    // body-parser errors carry a `type`; their messages quote the raw request
    return res.status(error.status).json({ message: error.type ? 'Invalid request' : error.message });
  }

  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
};
