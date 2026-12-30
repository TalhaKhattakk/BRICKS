import { useState } from 'react';

export default function usePagination(rows, pageSize = 10) {
  const [requested, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(requested, pages); // filtering or deleting can shorten the list
  const start = (page - 1) * pageSize;
  return { visible: rows.slice(start, start + pageSize), page, pages, setPage, start, total: rows.length };
}
