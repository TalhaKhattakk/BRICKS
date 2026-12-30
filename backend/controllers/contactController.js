import createCrud from '../utils/crud.js';
import { contactSchema, contactStatusSchema } from '../utils/schemas.js';

const messages = createCrud({ model: 'ContactMessage', label: 'Message', schema: contactStatusSchema });

export const getContactMessages = messages.list;
export const updateContactMessage = messages.update;
export const deleteContactMessage = messages.remove;

export const createContactMessage = async (req, res) => {
  await req.store.ContactMessage.create(contactSchema.parse(req.body));
  res.status(201).json({ message: 'Message sent successfully' });
};
