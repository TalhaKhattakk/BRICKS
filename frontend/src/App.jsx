import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

/* Auth Context & Protection */
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Loading from './components/Loading';

/* Public Pages */
import Layout from './components/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import AboutUs from './pages/AboutUs';
import HowItsMade from './pages/HowItsMade';
import ContactUs from './pages/ContactUs';
import OrderOnline from './pages/OrderOnline';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';

/* Admin Pages: downloaded only when someone opens them */
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminWorkers = lazy(() => import('./pages/admin/Workers'));
const AdminProduction = lazy(() => import('./pages/admin/Production'));
const AdminProducts = lazy(() => import('./pages/admin/Products'));
const AdminSuppliers = lazy(() => import('./pages/admin/Suppliers'));
const AdminTransport = lazy(() => import('./pages/admin/Transport'));
const AdminFinance = lazy(() => import('./pages/admin/Finance'));
const AdminSales = lazy(() => import('./pages/admin/Sales'));
const AdminOrders = lazy(() => import('./pages/admin/Orders'));
const AdminMessages = lazy(() => import('./pages/admin/Messages'));
const AdminReports = lazy(() => import('./pages/admin/Reports'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<Loading />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<AboutUs />} />
              <Route path="products" element={<Products />} />
              <Route path="how-it-works" element={<HowItsMade />} />
              <Route path="contact" element={<ContactUs />} />
              <Route path="order" element={<OrderOnline />} />

              {/* Protected Customer Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="profile" element={<Profile />} />
              </Route>
            </Route>

            {/* Auth / Individual Entry */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/verify/:token" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Protected Admin Routes */}
            <Route element={<ProtectedRoute adminOnly={true} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="workers" element={<AdminWorkers />} />
                <Route path="production" element={<AdminProduction />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="suppliers" element={<AdminSuppliers />} />
                <Route path="transport" element={<AdminTransport />} />
                <Route path="finance" element={<AdminFinance />} />
                <Route path="sales" element={<AdminSales />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;
