const Loader = ({ label = 'Loading...' }) => (
  <div className="flex items-center justify-center gap-3 py-10 text-slate-500">
    <div className="spinner" />
    <span className="text-sm">{label}</span>
  </div>
);

export default Loader;
