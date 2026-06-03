import mongoose from 'mongoose';
import User from './models/User.js';

mongoose.connect('mongodb://127.0.0.1:27017/bricks_auth')
  .then(async () => {
    const res = await User.updateMany({}, { $set: { role: 'admin' } });
    console.log(`Successfully upgraded ${res.modifiedCount} accounts to Admin role!`);
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
