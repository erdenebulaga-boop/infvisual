import React from 'react';
import { ServiceNode, Alert } from '../types';

interface HeaderProps {
  services: ServiceNode[];
  alerts: Alert[];
  isConnected: boolean;
  onAlertsClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  services,
  alerts,
  isConnected,
  onAlertsClick,
}) => {
  const healthy = services.filter((s) => s.status === 'healthy').length;
  const warning = services.filter((s) => s.status === 'warning').length;
  const critical = services.filter((s) => s.status === 'critical').length;
  const activeAlerts = alerts.filter((a) => !a.acknowledged).length;

  return (
    <header className="h-14 bg-dark-card border-b border-dark-border px-4 flex items-center justify-between">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="text-2xl">🔍</div>
        <div>
          <h1 className="text-lg font-semibold text-dark-text">
            System Visualizer
          </h1>
          <p className="text-xs text-dark-muted">
            dbdiagram-style Monitoring
          </p>
        </div>
      </div>

      {/* Status Overview */}
      <div className="flex items-center gap-6">
        {/* Service stats */}
        <div className="flex items-center gap-4">
          <StatusBadge
            count={healthy}
            label="Healthy"
            color="bg-green-500"
          />
          <StatusBadge
            count={warning}
            label="Warning"
            color="bg-amber-500"
          />
          <StatusBadge
            count={critical}
            label="Critical"
            color="bg-red-500"
          />
        </div>

        {/* Divider */}
        <div className="h-8 w-px bg-dark-border" />

        {/* Alerts button */}
        <button
          onClick={onAlertsClick}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors
            ${activeAlerts > 0
              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
              : 'bg-dark-elevated text-dark-muted hover:bg-dark-border'}
          `}
        >
          <span>🚨</span>
          <span className="text-sm font-medium">
            {activeAlerts > 0 ? `${activeAlerts} Alert${activeAlerts > 1 ? 's' : ''}` : 'Alerts'}
          </span>
        </button>

        {/* Connection status */}
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <span className="text-xs text-dark-muted">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {/* Time */}
        <div className="text-sm font-mono text-dark-muted">
          <Clock />
        </div>
      </div>
    </header>
  );
};

const StatusBadge: React.FC<{
  count: number;
  label: string;
  color: string;
}> = ({ count, label, color }) => (
  <div className="flex items-center gap-2">
    <div className={`w-3 h-3 rounded-full ${color}`} />
    <span className="text-sm text-dark-text font-medium">{count}</span>
    <span className="text-xs text-dark-muted hidden sm:inline">{label}</span>
  </div>
);

const Clock: React.FC = () => {
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span>
      {time.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })}
    </span>
  );
};
