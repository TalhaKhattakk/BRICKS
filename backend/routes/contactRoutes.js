import express from 'express';
import {
  createContactMessage, getContactMessages, updateContactMessage, deleteContactMessage,
} from '../controllers/contactController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const contactRoutes = (limits) => {
  const router = express.Router();

  router.route('/')
    .post(limits.form, createContactMessage) // Public create
    .get(protect, admin, getContactMessages);

  router.route('/:id')
    .put(protect, admin, updateContactMessage)
    .delete(protect, admin, deleteContactMessage);
  return router;
};

export default contactRoutes;
