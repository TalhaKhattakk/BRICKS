import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function AdminSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [found, setFound] = useState({ query: '', results: [] });
  const [open, setOpen] = useState(false);
  const term = query.trim();

  useEffect(() => {
    if (term.length < 2) return undefined;
    let current = true; // ignore answers to an older search
    const timer = setTimeout(() => {
      apiFetch(`/search?q=${encodeURIComponent(term)}`)
        .then((results) => current && setFound({ query: term, results }))
        .catch(() => current && setFound({ query: term, results: [] }));
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [term]);

  const choose = (path) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };
  const ready = found.query === term;

  return (
    <div className="relative w-full max-w-72" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
      <input
        type="search"
        aria-label="Search all records"
        placeholder="Search data..."
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (e.key === 'Enter' && ready && found.results[0]) choose(found.results[0].path);
        }}
        className="block w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500/20 focus:border-terracotta-500 focus:bg-white transition-all"
      />
      {open && term.length >= 2 && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] max-h-96 overflow-y-auto bg-white border border-gray-100 rounded-xl shadow-xl z-50 py-2">
          {!ready && <p className="px-4 py-3 text-gray-500">Searching...</p>}
          {ready && found.results.length === 0 && <p className="px-4 py-3 text-gray-500">Nothing matches “{term}”.</p>}
          {ready && found.results.map((result) => (
            <button key={`${result.type}-${result.id}`} type="button" onClick={() => choose(result.path)} className="w-full text-left px-4 py-2.5 hover:bg-gray-50 focus:bg-gray-50 outline-none flex justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-semibold text-brown-900 truncate">{result.title}</span>
                <span className="block text-xs text-gray-500 truncate">{result.detail}</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wide text-terracotta-600 shrink-0 mt-0.5">{result.type}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
