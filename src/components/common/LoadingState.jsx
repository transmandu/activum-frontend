import { Loader2 } from 'lucide-react';

// eslint-disable-next-line react/prop-types
const LoadingState = ({ label = 'Cargando...', className = 'min-h-[50vh]' }) => (
  <div
    role="status"
    aria-live="polite"
    className={`flex flex-col items-center justify-center gap-3 text-sm font-medium text-slate-600 ${className}`}
  >
    <Loader2
      size={28}
      aria-hidden="true"
      className="animate-spin text-blue-700 motion-reduce:animate-none"
    />
    <span>{label}</span>
  </div>
);

export default LoadingState;
