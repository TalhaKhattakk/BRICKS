import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import DemoBanner from './DemoBanner';

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <DemoBanner />
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
