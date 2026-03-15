import React from 'react';
import type { CloudflareZone } from '../../types';

interface DomainsTabProps {
  zones: CloudflareZone[];
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
}

export const DomainsTab: React.FC<DomainsTabProps> = ({ zones, selectedZoneId, onSelectZone }) => {
  if (zones.length === 0) {
    return (
      <div className="p-6 text-center text-dark-muted">
        No domains found
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      {zones.map((zone) => (
        <button
          key={zone.id}
          onClick={() => onSelectZone(zone.id)}
          className={`w-full text-left p-4 rounded-lg border transition-all ${
            selectedZoneId === zone.id
              ? 'border-orange-500/50 bg-orange-500/10'
              : 'border-dark-border bg-dark-elevated hover:border-dark-muted'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-dark-text">{zone.name}</span>
            <StatusBadge status={zone.status} />
          </div>

          <div className="flex items-center gap-4 text-xs text-dark-muted">
            <span className="flex items-center gap-1">
              <PlanIcon />
              {zone.plan.name}
            </span>
            {zone.dnsRecordCount !== undefined && (
              <span>{zone.dnsRecordCount} records</span>
            )}
            {zone.sslStatus && (
              <span className="flex items-center gap-1">
                <LockIcon />
                SSL {zone.sslStatus}
              </span>
            )}
          </div>

          <div className="mt-2 text-xs text-dark-muted">
            <span className="font-mono">NS: {zone.nameServers.join(', ')}</span>
          </div>
        </button>
      ))}
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, { bg: string; text: string }> = {
    active: { bg: 'bg-green-500/20', text: 'text-green-400' },
    pending: { bg: 'bg-amber-500/20', text: 'text-amber-400' },
    initializing: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
    moved: { bg: 'bg-gray-500/20', text: 'text-gray-400' },
    deleted: { bg: 'bg-red-500/20', text: 'text-red-400' },
    deactivated: { bg: 'bg-gray-500/20', text: 'text-gray-400' },
  };

  const style = colors[status] || colors.pending;

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
      {status}
    </span>
  );
};

const PlanIcon = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

const LockIcon = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);
