import { useState, useEffect, useCallback } from 'react';
import type {
  CloudflareZone,
  CloudflareDnsRecord,
  CloudflareDnsRecordInput,
  CloudflareSslSettings,
  SslMode,
} from '../types';

interface GatewayState {
  isLive: boolean;
  zones: CloudflareZone[];
  selectedZoneId: string | null;
  dnsRecords: CloudflareDnsRecord[];
  sslSettings: CloudflareSslSettings | null;
  loading: boolean;
  error: string | null;
}

export function useGateway() {
  const [state, setState] = useState<GatewayState>({
    isLive: false,
    zones: [],
    selectedZoneId: null,
    dnsRecords: [],
    sslSettings: null,
    loading: true,
    error: null,
  });

  // Fetch gateway overview on mount
  useEffect(() => {
    fetchGateway();
  }, []);

  // Fetch DNS + SSL when zone changes
  useEffect(() => {
    if (state.selectedZoneId) {
      fetchDnsRecords(state.selectedZoneId);
      fetchSslSettings(state.selectedZoneId);
    }
  }, [state.selectedZoneId]);

  const fetchGateway = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const res = await fetch('/api/gateway');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setState(prev => ({
        ...prev,
        isLive: data.isLive,
        zones: data.zones,
        selectedZoneId: data.zones.length > 0 ? data.zones[0].id : null,
        loading: false,
      }));
    } catch (err: any) {
      setState(prev => ({ ...prev, loading: false, error: err.message }));
    }
  }, []);

  const fetchDnsRecords = useCallback(async (zoneId: string) => {
    try {
      const res = await fetch(`/api/gateway/zones/${zoneId}/dns`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const records = await res.json();
      setState(prev => ({ ...prev, dnsRecords: records }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message }));
    }
  }, []);

  const fetchSslSettings = useCallback(async (zoneId: string) => {
    try {
      const res = await fetch(`/api/gateway/zones/${zoneId}/ssl`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const ssl = await res.json();
      setState(prev => ({ ...prev, sslSettings: ssl }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message }));
    }
  }, []);

  const selectZone = useCallback((zoneId: string) => {
    setState(prev => ({ ...prev, selectedZoneId: zoneId }));
  }, []);

  const createDnsRecord = useCallback(async (zoneId: string, input: CloudflareDnsRecordInput) => {
    const res = await fetch(`/api/gateway/zones/${zoneId}/dns`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    await fetchDnsRecords(zoneId);
  }, [fetchDnsRecords]);

  const updateDnsRecord = useCallback(async (zoneId: string, recordId: string, input: CloudflareDnsRecordInput) => {
    const res = await fetch(`/api/gateway/zones/${zoneId}/dns/${recordId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    await fetchDnsRecords(zoneId);
  }, [fetchDnsRecords]);

  const deleteDnsRecord = useCallback(async (zoneId: string, recordId: string) => {
    const res = await fetch(`/api/gateway/zones/${zoneId}/dns/${recordId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    await fetchDnsRecords(zoneId);
  }, [fetchDnsRecords]);

  const setSslMode = useCallback(async (zoneId: string, mode: SslMode) => {
    const res = await fetch(`/api/gateway/zones/${zoneId}/ssl/mode`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    await fetchSslSettings(zoneId);
  }, [fetchSslSettings]);

  return {
    ...state,
    selectZone,
    createDnsRecord,
    updateDnsRecord,
    deleteDnsRecord,
    setSslMode,
    refresh: fetchGateway,
  };
}
