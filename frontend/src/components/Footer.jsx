import { Link } from 'react-router-dom';
import Logo from './Logo';

const columns = [
  { title: 'Company', links: [['Our Story', '/about'], ["How It's Made", '/how-it-works']] },
  { title: 'Order', links: [['Products', '/products'], ['Request a Quote', '/order'], ['Contact Us', '/contact']] },
  { title: 'Account', links: [['Login / Demo', '/login'], ['Create Account', '/signup']] },
];

export default function Footer() {
  return (
    <footer className="bg-white pt-24 pb-8 border-t border-gray-100">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-20">
          
          {/* Brand & Intro */}
          <div className="lg:pr-8">
            <Link to="/" className="flex items-center gap-2 mb-6 cursor-pointer">
              <Logo />
              <span className="text-xl font-bold tracking-tight text-brown-900">
                BRICKS
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
              Leading the industry in sustainable and high-durability brick manufacturing since 2004.
            </p>
          </div>

          {columns.map(({ title, links }) => (
            <div key={title}>
              <h3 className="font-bold text-brown-900 mb-6 text-sm tracking-wide">{title}</h3>
              <ul className="space-y-4">
                {links.map(([name, path]) => (
                  <li key={path}>
                    <Link to={path} className="text-gray-500 text-sm hover:text-terracotta-600 transition-colors">{name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-400 border-t border-gray-100">
          <p>© {new Date().getFullYear()} BRICKS</p>
          <p>A portfolio project. The company and its data are fictional.</p>
        </div>
      </div>
    </footer>
  );
}
