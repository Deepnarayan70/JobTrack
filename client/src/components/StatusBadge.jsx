import { STATUS_STYLES } from '../utils/constants.js';

const StatusBadge = ({ status, className = '' }) => {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Applied;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
};

export default StatusBadge;
