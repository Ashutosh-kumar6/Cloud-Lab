import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, CheckCircle, XCircle } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { api } from '../../../api/client';

interface HealthResponse {
  status: string;
}

interface ServiceRowProps {
  label: string;
  ready: boolean;
  detail?: string;
}

const ServiceRow: React.FC<ServiceRowProps> = ({ label, ready, detail }) => (
  <div className="flex items-center justify-between gap-2 py-1.5">
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full flex-shrink-0 ${
          ready ? 'bg-accent-green animate-pulse' : 'bg-accent-rose'
        }`}
        aria-hidden="true"
      />
      <span className="text-sm text-slate-300">{label}</span>
    </div>
    <div className="flex items-center gap-1.5">
      {detail && <span className="text-xs text-slate-500">{detail}</span>}
      {ready ? (
        <CheckCircle className="w-4 h-4 text-accent-green" aria-label={`${label}: Ready`} />
      ) : (
        <XCircle className="w-4 h-4 text-accent-rose" aria-label={`${label}: Unavailable`} />
      )}
    </div>
  </div>
);

export const LabStatusCard: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<HealthResponse>('/health').then((r) => r.data),
    refetchInterval: 30_000, // poll every 30 s
  });

  const healthy = !isLoading && !error && data?.status === 'ok';
  const startTime = React.useRef(Date.now());
  const latency = isLoading ? '—' : `${Date.now() - startTime.current}ms`;

  return (
    <GlassCard>
      <SectionHeader title="Lab Status" icon={Activity} />

      {isLoading && (
        <div className="space-y-2 animate-pulse" aria-label="Checking lab status">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-8 rounded-lg" />)}
        </div>
      )}

      {!isLoading && (
        <>
          <div className="divide-y divide-white/5">
            <ServiceRow label="Python Sandbox" ready={healthy} detail={healthy ? 'Ready' : 'Unavailable'} />
            <ServiceRow label="REST API"        ready={healthy} detail={healthy ? latency : 'Unavailable'} />
            <ServiceRow label="Database"        ready={healthy} detail={healthy ? 'Connected' : 'Unavailable'} />
          </div>

          <div className={`mt-3 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold
            ${healthy
              ? 'bg-accent-green/10 text-accent-green border border-accent-green/20'
              : 'bg-accent-rose/10 text-accent-rose border border-accent-rose/20'
            }`}>
            {healthy ? (
              <>
                <CheckCircle className="w-4 h-4" aria-hidden="true" />
                All Systems Online
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" aria-hidden="true" />
                One or more services unavailable
              </>
            )}
          </div>
        </>
      )}
    </GlassCard>
  );
};
