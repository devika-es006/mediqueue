const EmptyState = ({ title = 'Nothing here yet', subtitle = '' }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 text-slate-400">
    <svg width="72" height="72" viewBox="0 0 24 24" fill="none" className="mb-3 text-brand-200">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
    <p className="font-medium text-slate-500">{title}</p>
    {subtitle && <p className="text-sm mt-1">{subtitle}</p>}
  </div>
);

export default EmptyState;
