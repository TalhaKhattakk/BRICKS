// Demo visitors are not rows in the users collection. Their identity is built per request.
export const DEMO_CUSTOMER_ID = '65d000000000000000000001';
const DEMO_ADMIN_ID = '65d000000000000000000002';

export const DEMO_PROFILES = {
  admin: { name: 'Demo Admin', phone: '+92 300 0000001' },
  customer: { name: 'Demo Customer', phone: '+92 300 0000002' },
};

export const demoUser = (role, session) => ({
  _id: role === 'admin' ? DEMO_ADMIN_ID : DEMO_CUSTOMER_ID,
  email: `${role}@bricks.example`,
  name: session.profiles?.[role]?.name || DEMO_PROFILES[role].name,
  phone: session.profiles?.[role]?.phone || '',
  role,
  isDemo: true,
});
