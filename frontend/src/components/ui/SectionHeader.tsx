import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  icon?: React.ElementType;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  icon: Icon,
  viewAllHref,
  viewAllLabel = 'View All',
}) => (
  <div className="flex items-center justify-between mb-4">
    <h2 className="text-base font-semibold text-white flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-primary-light" aria-hidden="true" />}
      {title}
    </h2>
    {viewAllHref && (
      <Link
        to={viewAllHref}
        className="flex items-center gap-1 text-xs text-primary-light hover:text-accent-cyan transition-colors"
      >
        {viewAllLabel}
        <ArrowRight className="w-3 h-3" aria-hidden="true" />
      </Link>
    )}
  </div>
);
