import express from 'express';
import { getTransports, createTransport, updateTransport, deleteTransport } from '../controllers/transportController.js';

const router = express.Router();

router.route('/')
  .get(getTransports)
  .post(createTransport);

router.route('/:id')
  .put(updateTransport)
  .delete(deleteTransport);

export default router;
