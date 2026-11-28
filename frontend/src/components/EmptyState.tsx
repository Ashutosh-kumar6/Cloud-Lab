import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center">
      <Icon className="w-8 h-8 text-slate-500" />
    </div>
    <div>
      <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 mt-1 max-w-xs">{description}</p>
      )}
    </div>
    {action && <div>{action}</div>}
  </div>
);
