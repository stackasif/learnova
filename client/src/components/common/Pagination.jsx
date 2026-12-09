// Reusable pagination footer for Students, Trainers, Courses, and Attendance tables
function Pagination({ currentPage, totalItems, itemsPerPage, onPageChange, itemLabel }) {
  // Calculate total pages and visible item range
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(safePage * itemsPerPage, totalItems);

  // Build page number buttons [1, 2, 3, ...]
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pageNumbers.push(i);
  }

  return (
    <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md px-gutter-lg py-gutter-md border-t border-border bg-surface">
      <p className="font-body text-body-sm text-text-secondary tabular-nums">
        {totalItems === 0
          ? `Showing 0 of 0 ${itemLabel}.`
          : `Showing ${startIndex}–${endIndex} of ${totalItems} ${itemLabel}.`}
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-gutter-xs">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1 || totalItems === 0}
          className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface font-label text-label-sm hover:bg-surface-subtle disabled:bg-off-white disabled:text-text-secondary disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          Previous
        </button>

        {pageNumbers.map((page) => {
          const isCurrent = page === safePage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`w-8 h-8 rounded font-label text-label-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                isCurrent
                  ? 'bg-primary text-on-primary'
                  : 'border border-border bg-surface text-on-surface hover:bg-surface-subtle'
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages || totalItems === 0}
          className="px-3 py-1.5 rounded border border-border bg-surface text-on-surface font-label text-label-sm hover:bg-surface-subtle disabled:bg-off-white disabled:text-text-secondary disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          Next
        </button>
      </nav>
    </footer>
  );
}

export default Pagination;
