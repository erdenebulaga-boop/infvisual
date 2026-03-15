import React, { useState } from 'react';
import { useGateway } from '../hooks/useGateway';
import { SidePanel } from './SidePanel';
import { DomainsTab } from './gateway/DomainsTab';
import { DnsTab } from './gateway/DnsTab';
import { SslTab } from './gateway/SslTab';
import type { ServiceNode } from '../types';

interface SidePanelGatewayProps {
  service: ServiceNode;
  onClose: () => void;
}

type Tab = 'domains' | 'dns' | 'ssl';

export const SidePanelGateway: React.FC<SidePanelGatewayProps> = ({ service, onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('domains');
  const [tokenInput, setTokenInput] = useState('');
  const [tokenLoading, setTokenLoading] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const gateway = useGateway();

  const handleTokenSubmit = async () => {
    if (!tokenInput.trim()) return;
    setTokenLoading(true);
    setTokenError(null);
    try {
      const res = await fetch('/api/gateway/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to set token');
      setTokenInput('');
      gateway.refresh();
    } catch (err: any) {
      setTokenError(err.message);
    } finally {
      setTokenLoading(false);
    }
  };

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'domains', label: 'Domains', count: gateway.zones.length },
    { id: 'dns', label: 'DNS', count: gateway.dnsRecords.length },
    { id: 'ssl', label: 'SSL/TLS' },
  ];

  return (
    <SidePanel onClose={onClose} width="w-[560px]">
      {/* Header */}
      <div className="p-4 border-b border-dark-border bg-gradient-to-r from-orange-500/10 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CloudflareIcon />
            <div>
              <h2 className="text-lg font-semibold text-dark-text">{service.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  gateway.isLive
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {gateway.isLive ? 'LIVE' : 'DEMO'}
                </span>
                <span className="text-xs text-dark-muted">
                  {gateway.zones.length} domain{gateway.zones.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-dark-elevated rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* API Token Input */}
      {!gateway.isLive && (
        <div className="p-4 border-b border-dark-border bg-amber-500/5">
          <h3 className="text-sm font-medium text-dark-muted mb-2">Cloudflare API Token</h3>
          <div className="flex gap-2">
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTokenSubmit()}
              placeholder="Enter your API token..."
              className="flex-1 px-3 py-2 bg-dark-elevated border border-dark-border rounded-lg text-sm text-dark-text placeholder-dark-muted focus:outline-none focus:border-orange-500/50"
            />
            <button
              onClick={handleTokenSubmit}
              disabled={tokenLoading || !tokenInput.trim()}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
            >
              {tokenLoading ? '...' : 'Connect'}
            </button>
          </div>
          {tokenError && (
            <p className="mt-2 text-xs text-red-400">{tokenError}</p>
          )}
          <p className="mt-2 text-xs text-dark-muted">
            Enter your Cloudflare API token to manage DNS and SSL settings.
          </p>
        </div>
      )}

      {/* Tab bar */}
      <div className="flex border-b border-dark-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${
              activeTab === tab.id
                ? 'text-orange-400'
                : 'text-dark-muted hover:text-dark-text'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                activeTab === tab.id
                  ? 'bg-orange-500/20 text-orange-400'
                  : 'bg-dark-elevated text-dark-muted'
              }`}>
                {tab.count}
              </span>
            )}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {gateway.loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-dark-muted text-sm">Loading gateway data...</p>
          </div>
        ) : gateway.error ? (
          <div className="p-6">
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{gateway.error}</p>
              <button
                onClick={gateway.refresh}
                className="mt-2 text-xs text-red-400 hover:text-red-300 underline"
              >
                Retry
              </button>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'domains' && (
              <DomainsTab
                zones={gateway.zones}
                selectedZoneId={gateway.selectedZoneId}
                onSelectZone={gateway.selectZone}
              />
            )}
            {activeTab === 'dns' && (
              <DnsTab
                records={gateway.dnsRecords}
                zoneId={gateway.selectedZoneId}
                isLive={gateway.isLive}
                onCreateRecord={gateway.createDnsRecord}
                onUpdateRecord={gateway.updateDnsRecord}
                onDeleteRecord={gateway.deleteDnsRecord}
              />
            )}
            {activeTab === 'ssl' && (
              <SslTab
                ssl={gateway.sslSettings}
                zoneId={gateway.selectedZoneId}
                isLive={gateway.isLive}
                onSetSslMode={gateway.setSslMode}
              />
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-dark-border flex items-center justify-between text-xs text-dark-muted">
        <span>
          {gateway.isLive ? 'Connected to Cloudflare API' : 'Using demo data'}
        </span>
        <button
          onClick={gateway.refresh}
          className="hover:text-dark-text transition-colors flex items-center gap-1"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>
    </SidePanel>
  );
};

const CloudflareIcon = () => (
  <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M16.5 15.2l.7-2.4c.1-.4.1-.7-.1-1-.2-.2-.5-.4-.8-.4l-8.8-.1c-.1 0-.2-.1-.2-.1s0-.1.1-.2c0-.1.1-.1.2-.1l8.9-.1c1-.1 2.1-.9 2.5-1.9l.5-1.3c0-.1.1-.2.1-.3 0 0 0-.1-.1-.1C18.8 5.1 16.6 4 14.1 4 11.1 4 8.5 5.8 7.5 8.4c-.6-.4-1.3-.7-2.1-.6-1.2.1-2.2 1.1-2.3 2.3-.1.4 0 .8.1 1.2C1.5 11.5 0 13.1 0 15.1c0 .3 0 .5.1.7 0 .1.1.2.2.2h15.9c.1 0 .2-.1.3-.2l.1-.3-.1-.3z" fill="#F38020"/>
      <path d="M19.4 11.5h-.3c-.1 0-.1 0-.2.1l-.5 1.7c-.1.4-.1.7.1 1 .2.2.5.4.8.4l2.2.1c.1 0 .2.1.2.1s0 .1-.1.2c0 .1-.1.1-.2.1L19 15.3c-1 .1-2.1.9-2.5 1.9l-.1.4c0 .1 0 .2.1.2h6.8c.1 0 .2-.1.2-.2.3-.7.5-1.5.5-2.3 0-2.1-1.7-3.8-3.8-3.8h-.8z" fill="#FAAE40"/>
    </svg>
  </div>
);
