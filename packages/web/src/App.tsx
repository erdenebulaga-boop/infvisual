import React, { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { Header } from './components/Header';
import { ServiceNode } from './components/ServiceNode';
import { RelationLines } from './components/RelationLines';
import { ServiceDetail } from './components/ServiceDetail';
import { AlertPanel } from './components/AlertPanel';
import {
  ServiceNode as ServiceNodeType,
  ServiceRelation,
  ServiceGroup,
  Alert,
  DashboardConfig,
} from './types';

interface AppState {
  services: ServiceNodeType[];
  relations: ServiceRelation[];
  groups: ServiceGroup[];
  alerts: Alert[];
  config: DashboardConfig | null;
}

function App() {
  const [state, setState] = useState<AppState>({
    services: [],
    relations: [],
    groups: [],
    alerts: [],
    config: null,
  });
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [showAlerts, setShowAlerts] = useState(false);

  const { isConnected, lastMessage, sendMessage } = useWebSocket();

  // Handle WebSocket messages
  useEffect(() => {
    if (!lastMessage) return;

    switch (lastMessage.type) {
      case 'init':
        setState({
          services: lastMessage.data.services,
          relations: lastMessage.data.relations,
          groups: lastMessage.data.groups,
          alerts: lastMessage.data.alerts,
          config: lastMessage.data.config,
        });
        break;

      case 'services_update':
        setState((prev) => ({
          ...prev,
          services: lastMessage.data.services,
        }));
        break;

      case 'alert_new':
        setState((prev) => ({
          ...prev,
          alerts: [...prev.alerts, lastMessage.data],
        }));
        break;

      case 'alert_resolved':
        setState((prev) => ({
          ...prev,
          alerts: prev.alerts.filter((a) => a.id !== lastMessage.data),
        }));
        break;

      case 'position_update':
        setState((prev) => ({
          ...prev,
          services: prev.services.map((s) =>
            s.id === lastMessage.data.id
              ? { ...s, position: lastMessage.data.position }
              : s
          ),
        }));
        break;
    }
  }, [lastMessage]);

  // Handle service position change (drag)
  const handlePositionChange = useCallback(
    (id: string, position: { x: number; y: number }) => {
      // Update local state immediately for smooth drag
      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === id ? { ...s, position } : s
        ),
      }));

      // Send update to server
      sendMessage({
        type: 'position_update',
        timestamp: Date.now(),
        data: { id, position },
      });
    },
    [sendMessage]
  );

  // Handle alert acknowledgment
  const handleAcknowledge = useCallback(
    async (alertId: string) => {
      try {
        await fetch(`/api/alerts/${alertId}/acknowledge`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ by: 'user' }),
        });

        setState((prev) => ({
          ...prev,
          alerts: prev.alerts.map((a) =>
            a.id === alertId ? { ...a, acknowledged: true } : a
          ),
        }));
      } catch (error) {
        console.error('Failed to acknowledge alert:', error);
      }
    },
    []
  );

  const selectedServiceData = state.services.find(
    (s) => s.id === selectedService
  );

  const activeAlerts = state.alerts.filter((a) => !a.acknowledged);

  return (
    <div className="h-screen flex flex-col bg-dark-bg">
      {/* Header */}
      <Header
        services={state.services}
        alerts={state.alerts}
        isConnected={isConnected}
        onAlertsClick={() => setShowAlerts(true)}
      />

      {/* Main canvas */}
      <div className="flex-1 relative overflow-hidden">
        <div
          id="canvas"
          className="canvas absolute inset-0 overflow-auto"
          onClick={() => setSelectedService(null)}
        >
          {/* Relation lines (SVG layer) */}
          <RelationLines
            relations={state.relations}
            services={state.services}
            showLabels={state.config?.showLabels ?? true}
            animate={state.config?.animateConnections ?? true}
          />

          {/* Service nodes */}
          {state.services.map((service) => (
            <ServiceNode
              key={service.id}
              service={service}
              isSelected={selectedService === service.id}
              onSelect={setSelectedService}
              onPositionChange={handlePositionChange}
            />
          ))}
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-dark-card/90 backdrop-blur-sm border border-dark-border rounded-lg p-3">
          <div className="text-xs text-dark-muted mb-2 font-medium">Status</div>
          <div className="space-y-1.5">
            <LegendItem color="#22c55e" label="Healthy" />
            <LegendItem color="#f59e0b" label="Warning" />
            <LegendItem color="#ef4444" label="Critical" />
            <LegendItem color="#6b7280" label="Unknown" />
          </div>
        </div>

        {/* Help */}
        <div className="absolute bottom-4 right-4 bg-dark-card/90 backdrop-blur-sm border border-dark-border rounded-lg p-3 text-xs text-dark-muted">
          <p>• Drag nodes to reposition</p>
          <p>• Click node for details</p>
          <p>• Real-time updates via WebSocket</p>
        </div>
      </div>

      {/* Service detail panel */}
      {selectedServiceData && (
        <ServiceDetail
          service={selectedServiceData}
          onClose={() => setSelectedService(null)}
        />
      )}

      {/* Alert panel */}
      {showAlerts && (
        <AlertPanel
          alerts={state.alerts}
          onAcknowledge={handleAcknowledge}
          onClose={() => setShowAlerts(false)}
        />
      )}

      {/* Alert indicator (when panel is closed) */}
      {!showAlerts && activeAlerts.length > 0 && (
        <button
          onClick={() => setShowAlerts(true)}
          className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-pulse z-40"
        >
          <span>🚨</span>
          <span className="font-medium">
            {activeAlerts.length} Active Alert{activeAlerts.length > 1 ? 's' : ''}
          </span>
        </button>
      )}
    </div>
  );
}

const LegendItem: React.FC<{ color: string; label: string }> = ({
  color,
  label,
}) => (
  <div className="flex items-center gap-2">
    <div
      className="w-3 h-3 rounded-full"
      style={{ backgroundColor: color }}
    />
    <span className="text-dark-text text-xs">{label}</span>
  </div>
);

export default App;
