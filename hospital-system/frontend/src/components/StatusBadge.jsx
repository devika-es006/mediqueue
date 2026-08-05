const map = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Completed: 'badge-completed',
  Cancelled: 'badge-cancelled',
};

const StatusBadge = ({ status }) => <span className={map[status] || 'badge'}>{status}</span>;

export default StatusBadge;
