export default function Pagination({ page, pages, setPage, start, visible, total }) {
  if (total === 0) return null;
  const button = 'px-3 py-1.5 rounded-lg border border-gray-200 font-bold text-brown-900 hover:border-terracotta-500 disabled:opacity-40 disabled:hover:border-gray-200 transition-colors';

  return (
    <div className="px-6 py-4 border-t border-gray-100 flex flex-wrap gap-3 justify-between items-center text-sm text-gray-500">
      <span>Showing {start + 1} to {start + visible.length} of {total}</span>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className={button}>&lt;</button>
          <span>Page {page} of {pages}</span>
          <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)} className={button}>&gt;</button>
        </div>
      )}
    </div>
  );
}
