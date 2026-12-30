import { Link } from 'react-router-dom';
import Logo from './Logo';

// Frame shared by the login, signup and password pages
export default function AuthCard({ title, subtitle, status, children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link to="/" className="flex justify-center items-center gap-3 mb-8">
          <Logo className="h-10 w-10" />
          <span className="text-3xl font-bold tracking-tight text-brown-900">BRICKS</span>
        </Link>
        <h2 className="text-center text-3xl font-bold tracking-tight text-brown-900">{title}</h2>
        {subtitle && <p className="mt-2 text-center text-sm text-gray-500">{subtitle}</p>}
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-10 px-8 shadow-xl border border-gray-100 rounded-2xl">
          {status?.message && (
            <div role={status.type === 'error' ? 'alert' : 'status'} className={`mb-6 text-sm p-3 rounded-md border ${status.type === 'error' ? 'text-red-600 bg-red-50 border-red-100' : 'text-green-700 bg-green-50 border-green-100'}`}>
              {status.message}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
