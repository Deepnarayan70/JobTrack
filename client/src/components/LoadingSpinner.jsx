import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ fullScreen = false, size = 'md', label = '', className = 'text-blue-600' }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-7 w-7',
    lg: 'h-10 w-10',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <Loader2 className={`${sizes[size] || sizes.md} animate-spin ${className}`} />
      {label ? <p className="text-sm font-medium text-slate-600">{label}</p> : null}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
