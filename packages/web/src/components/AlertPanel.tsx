import React from 'react';
import { Alert } from '../types';

interface AlertPanelProps {
  alerts: Alert[];
  onAcknowledge: (alertId: string) => void;
  onClose: () => void;
}

export const AlertPanel: React.FC<AlertPanelProps> = ({
  alerts,
  onAcknowledge,
  onClose,
}) => {
  const sortedAlerts = [...alerts].sort((a, b) => {
    // Critical first, then warning, then by timestamp
    if (a.severity !== b.severity) {
      return a.severity === 'critical' ? -1 : 1;
    }
    return b.timestamp - a.timestamp;
  });

  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;
  const warningCount = alerts.filter((a) => a.severity === 'warning').length;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-dark-card border-l border-dark-border shadow-2xl z-50 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-dark-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-dark-text flex items-center gap-2">
            🚨 Alerts
            {alerts.length > 0 && (
              <span className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded-full text-xs">
                {alerts.length}
              </span>
            )}
          </h2>
          <div className="flex gap-3 mt-1 text-xs">
            {criticalCount > 0 && (
              <span className="text-red-400">{criticalCount} critical</span>
            )}
            {warningCount > 0 && (
              <span className="text-amber-400">{warningCount} warning</span>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-dark-elevated rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Alerts list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sortedAlerts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">✅</div>
            <p className="text-dark-muted">All systems operational</p>
            <p className="text-dark-muted text-sm mt-1">No active alerts</p>
          </div>
        ) : (
          sortedAlerts.map((alert) => (
            <AlertItem
              key={alert.id}
              alert={alert}
              onAcknowledge={() => onAcknowledge(alert.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};

const AlertItem: React.FC<{
  alert: Alert;
  onAcknowledge: () => void;
}> = ({ alert, onAcknowledge }) => {
  const severityColors = {
    critical: {
      bg: 'bg-red-500/10',
      border: 'border-red-500',
      text: 'text-red-400',
      icon: '🔴',
    },
    warning: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500',
      text: 'text-amber-400',
      icon: '🟡',
    },
    info: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500',
      text: 'text-blue-400',
      icon: '🔵',
    },
  };

  const colors = severityColors[alert.severity];
  const timeAgo = getTimeAgo(alert.timestamp);

  return (
    <div
      className={`
        alert-item ${alert.severity}
        ${colors.bg} rounded-lg p-3
        ${alert.acknowledged ? 'opacity-60' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        <span className="text-lg">{colors.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-dark-text truncate">
              {alert.serviceName}
            </span>
            <span className={`text-xs px-1.5 py-0.5 rounded ${colors.bg} ${colors.text}`}>
              {alert.severity}
            </span>
          </div>
          <p className="text-sm text-dark-muted mt-1">{alert.message}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-dark-muted">{timeAgo}</span>
            {!alert.acknowledged && (
              <button
                onClick={onAcknowledge}
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                Acknowledge
              </button>
            )}
            {alert.acknowledged && (
              <span className="text-xs text-dark-muted">Acknowledged</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function getTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}
