import React, { useState, useCallback, useRef } from 'react';
import {
  ServiceNode as ServiceNodeType,
  getServiceIcon,
  getStatusColor,
  formatResponseTime,
  formatErrorRate,
} from '../types';

interface ServiceNodeProps {
  service: ServiceNodeType;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onPositionChange: (id: string, position: { x: number; y: number }) => void;
}

export const ServiceNode: React.FC<ServiceNodeProps> = ({
  service,
  isSelected,
  onSelect,
  onPositionChange,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return; // Only left click
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      let hasDragged = false;
      const DRAG_THRESHOLD = 5;

      const rect = nodeRef.current?.getBoundingClientRect();
      if (rect) {
        dragOffset.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      }

      const handleMouseMove = (e: MouseEvent) => {
        if (!hasDragged) {
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
          hasDragged = true;
          setIsDragging(true);
        }

        const canvas = document.getElementById('canvas');
        if (!canvas) return;

        const canvasRect = canvas.getBoundingClientRect();
        const x = e.clientX - canvasRect.left + canvas.scrollLeft - dragOffset.current.x;
        const y = e.clientY - canvasRect.top + canvas.scrollTop - dragOffset.current.y;

        // Snap to grid (20px)
        const snappedX = Math.round(x / 20) * 20;
        const snappedY = Math.round(y / 20) * 20;

        onPositionChange(service.id, { x: snappedX, y: snappedY });
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [service.id, onPositionChange]
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelect(service.id);
    },
    [service.id, onSelect]
  );

  const statusColor = getStatusColor(service.status);
  const icon = getServiceIcon(service.type);

  return (
    <div
      ref={nodeRef}
      className={`
        service-node absolute select-none
        bg-dark-card border-2 rounded-lg shadow-lg
        min-w-[180px]
        ${isDragging ? 'dragging shadow-2xl scale-105' : 'transition-shadow transition-transform duration-150'}
        ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-dark-bg' : ''}
        status-${service.status}
      `}
      style={{
        left: service.position.x,
        top: service.position.y,
        borderColor: statusColor,
        zIndex: isDragging ? 100 : isSelected ? 50 : 1,
      }}
      onDoubleClick={handleDoubleClick}
    >
      {/* Header - drag handle */}
      <div
        className={`px-3 py-2 rounded-t-md flex items-center gap-2 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ backgroundColor: `${service.color || statusColor}20` }}
        onMouseDown={handleMouseDown}
      >
        <span className="text-lg">{icon}</span>
        <span className="font-semibold text-sm text-dark-text truncate">
          {service.name}
        </span>
        <div
          className="ml-auto w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: statusColor }}
          title={service.status}
        />
      </div>

      {/* Metrics */}
      <div className="px-3 py-2 space-y-1">
        <div className="flex justify-between items-center text-xs">
          <span className="text-dark-muted">Response</span>
          <span
            className={`font-mono font-medium ${
              service.metrics.responseTime > 200
                ? service.metrics.responseTime > 500
                  ? 'text-red-400'
                  : 'text-amber-400'
                : 'text-green-400'
            }`}
          >
            {formatResponseTime(service.metrics.responseTime)}
          </span>
        </div>
        <div className="flex justify-between items-center text-xs">
          <span className="text-dark-muted">Errors</span>
          <span
            className={`font-mono font-medium ${
              service.metrics.errorRate > 1
                ? service.metrics.errorRate > 5
                  ? 'text-red-400'
                  : 'text-amber-400'
                : 'text-green-400'
            }`}
          >
            {formatErrorRate(service.metrics.errorRate)}
          </span>
        </div>

        {/* Sparkline */}
        {service.metrics.responseTimeHistory.length > 1 && (
          <Sparkline
            data={service.metrics.responseTimeHistory}
            color={statusColor}
            width={154}
            height={24}
          />
        )}
      </div>

      {/* Port / info indicator */}
      <div className="px-3 py-1 border-t border-dark-border">
        <span className="text-xs text-dark-muted font-mono">
          {service.type === 'gateway' && service.description
            ? service.description
            : `:${service.port}`}
        </span>
      </div>
    </div>
  );
};

// Simple sparkline component
const Sparkline: React.FC<{
  data: number[];
  color: string;
  width: number;
  height: number;
}> = ({ data, color, width, height }) => {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} className="mt-1">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        opacity={0.7}
      />
    </svg>
  );
};
