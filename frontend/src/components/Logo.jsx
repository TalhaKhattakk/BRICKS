// The BRICKS mark: a letter B laid in courses of brick. public/favicon.svg uses the same shape.
export default function Logo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="32" height="32" rx="7" className="fill-terracotta-600" />
      <path fill="#fff" d="M7 4h9v4H7zM17 4h4a4 4 0 0 1 4 4h-8zM7 9h5v4H7zM20 9h5a4 4 0 0 1-4 4h-1zM7 14h7v4H7zM15 14h7a4 4 0 0 1 4 4H15zM7 19h5v4H7zM21 19h5v4h-5zM7 24h9v4H7zM17 24h9a4 4 0 0 1-4 4h-5z" />
    </svg>
  );
}
