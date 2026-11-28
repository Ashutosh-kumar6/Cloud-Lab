import React from 'react';
import { AlertCircle, XCircle } from 'lucide-react';

interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
  variant?: 'error' | 'warning' | 'ratelimit';
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  onDismiss,
  variant = 'error',
}) => {
  const styles: Record<string, string> = {
    error:     'bg-red-950/50 border-red-800 text-red-300',
    warning:   'bg-yellow-950/50 border-yellow-800 text-yellow-300',
    ratelimit: 'bg-orange-950/50 border-orange-800 text-orange-300',
  };

  return (
    <div role="alert" className={`flex items-start gap-3 border rounded-xl p-4 text-sm ${styles[variant]}`}>
      <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss"
          className="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity"
        >
          <XCircle className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
