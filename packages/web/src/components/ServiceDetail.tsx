import React from 'react';
import {
  ServiceNode,
  getServiceIcon,
  getStatusColor,
  formatResponseTime,
  formatErrorRate,
} from '../types';
import { SidePanel } from './SidePanel';

interface SidePanelServiceProps {
  service: ServiceNode;
  onClose: () => void;
}

export const SidePanelService: React.FC<SidePanelServiceProps> = ({
  service,
  onClose,
}) => {
  const statusColor = getStatusColor(service.status);
  const icon = getServiceIcon(service.type);

  return (
    <SidePanel onClose={onClose}>
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div
        className="p-4 border-b border-dark-border"
        style={{ backgroundColor: `${service.color || statusColor}15` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{icon}</span>
            <div>
              <h2 className="text-lg font-semibold text-dark-text">
                {service.name}
              </h2>
              <span className="text-sm text-dark-muted capitalize">
                {service.type}
              </span>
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

        {/* Status badge */}
        <div className="mt-3 flex items-center gap-2">
          <div
            className="px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5"
            style={{
              backgroundColor: `${statusColor}20`,
              color: statusColor,
            }}
          >
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: statusColor }}
            />
            {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
          </div>
          <span className="text-xs text-dark-muted">
            Last check: {new Date(service.lastCheck).toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="p-4 grid grid-cols-2 gap-3">
        <MetricCard
          label="Response Time"
          value={formatResponseTime(service.metrics.responseTime)}
          status={
            service.metrics.responseTime > 500
              ? 'critical'
              : service.metrics.responseTime > 200
              ? 'warning'
              : 'healthy'
          }
        />
        <MetricCard
          label="Error Rate"
          value={formatErrorRate(service.metrics.errorRate)}
          status={
            service.metrics.errorRate > 5
              ? 'critical'
              : service.metrics.errorRate > 1
              ? 'warning'
              : 'healthy'
          }
        />
        <MetricCard
          label="Uptime"
          value={`${service.metrics.uptime.toFixed(1)}%`}
          status={
            service.metrics.uptime < 95
              ? 'critical'
              : service.metrics.uptime < 99
              ? 'warning'
              : 'healthy'
          }
        />
        <MetricCard
          label="Port"
          value={`:${service.port}`}
          status="healthy"
        />
      </div>

      {/* Response Time Chart */}
      <div className="px-4 pb-4">
        <h3 className="text-sm font-medium text-dark-muted mb-2">
          Response Time History
        </h3>
        <div className="bg-dark-elevated rounded-lg p-3">
          <DetailChart
            data={service.metrics.responseTimeHistory}
            color={statusColor}
            label="ms"
          />
        </div>
      </div>

      {/* Error Rate Chart */}
      <div className="px-4 pb-4">
        <h3 className="text-sm font-medium text-dark-muted mb-2">
          Error Rate History
        </h3>
        <div className="bg-dark-elevated rounded-lg p-3">
          <DetailChart
            data={service.metrics.errorRateHistory}
            color="#ef4444"
            label="%"
          />
        </div>
      </div>

      {/* Connection Info */}
      <div className="px-4 pb-4">
        <h3 className="text-sm font-medium text-dark-muted mb-2">
          Connection
        </h3>
        <div className="bg-dark-elevated rounded-lg p-3 space-y-2">
          <InfoRow label="Host" value={service.host} />
          <InfoRow label="Port" value={service.port.toString()} />
          <InfoRow label="Protocol" value={service.protocol.toUpperCase()} />
          <InfoRow
            label="Discovered"
            value={new Date(service.discoveredAt).toLocaleDateString()}
          />
        </div>
      </div>

      {/* Tags */}
      {service.tags && service.tags.length > 0 && (
        <div className="px-4 pb-4">
          <h3 className="text-sm font-medium text-dark-muted mb-2">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {service.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-dark-elevated rounded text-xs text-dark-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Description */}
      {service.description && (
        <div className="px-4 pb-4">
          <h3 className="text-sm font-medium text-dark-muted mb-2">
            Description
          </h3>
          <p className="text-sm text-dark-text">{service.description}</p>
        </div>
      )}
    </div>
    </SidePanel>
  );
};

// Metric card component
const MetricCard: React.FC<{
  label: string;
  value: string;
  status: 'healthy' | 'warning' | 'critical';
}> = ({ label, value, status }) => {
  const colors = {
    healthy: 'text-green-400',
    warning: 'text-amber-400',
    critical: 'text-red-400',
  };

  return (
    <div className="bg-dark-elevated rounded-lg p-3">
      <div className="text-xs text-dark-muted mb-1">{label}</div>
      <div className={`text-lg font-semibold font-mono ${colors[status]}`}>
        {value}
      </div>
    </div>
  );
};

// Info row component
const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between text-sm">
    <span className="text-dark-muted">{label}</span>
    <span className="text-dark-text font-mono">{value}</span>
  </div>
);

// Detail chart component
const DetailChart: React.FC<{
  data: number[];
  color: string;
  label: string;
}> = ({ data, color, label }) => {
  if (data.length < 2) {
    return (
      <div className="h-20 flex items-center justify-center text-dark-muted text-sm">
        Collecting data...
      </div>
    );
  }

  const width = 320;
  const height = 80;
  const padding = { top: 10, right: 10, bottom: 20, left: 40 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((value, index) => {
      const x = padding.left + (index / (data.length - 1)) * chartWidth;
      const y = padding.top + chartHeight - ((value - min) / range) * chartHeight;
      return `${x},${y}`;
    })
    .join(' ');

  const currentValue = data[data.length - 1];

  return (
    <svg width={width} height={height}>
      {/* Grid lines */}
      <line
        x1={padding.left}
        y1={padding.top}
        x2={padding.left}
        y2={height - padding.bottom}
        stroke="#30363d"
        strokeWidth="1"
      />
      <line
        x1={padding.left}
        y1={height - padding.bottom}
        x2={width - padding.right}
        y2={height - padding.bottom}
        stroke="#30363d"
        strokeWidth="1"
      />

      {/* Y-axis labels */}
      <text
        x={padding.left - 5}
        y={padding.top + 4}
        textAnchor="end"
        fill="#8b949e"
        fontSize="10"
      >
        {max.toFixed(0)}
      </text>
      <text
        x={padding.left - 5}
        y={height - padding.bottom}
        textAnchor="end"
        fill="#8b949e"
        fontSize="10"
      >
        {min.toFixed(0)}
      </text>

      {/* Line */}
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />

      {/* Current value */}
      <text
        x={width - padding.right}
        y={height - 5}
        textAnchor="end"
        fill={color}
        fontSize="11"
        fontFamily="JetBrains Mono"
      >
        {currentValue.toFixed(1)}{label}
      </text>
    </svg>
  );
};
