import React, { useState } from 'react';
import type { CloudflareDnsRecord, CloudflareDnsRecordInput, DnsRecordType } from '../../types';

interface DnsTabProps {
  records: CloudflareDnsRecord[];
  zoneId: string | null;
  isLive: boolean;
  onCreateRecord: (zoneId: string, input: CloudflareDnsRecordInput) => Promise<void>;
  onUpdateRecord: (zoneId: string, recordId: string, input: CloudflareDnsRecordInput) => Promise<void>;
  onDeleteRecord: (zoneId: string, recordId: string) => Promise<void>;
}

const DNS_TYPES: DnsRecordType[] = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SRV', 'CAA', 'PTR'];

export const DnsTab: React.FC<DnsTabProps> = ({
  records,
  zoneId,
  isLive,
  onCreateRecord,
  onUpdateRecord,
  onDeleteRecord,
}) => {
  const [filterType, setFilterType] = useState<DnsRecordType | 'ALL'>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!zoneId) {
    return (
      <div className="p-6 text-center text-dark-muted">
        Select a domain to view DNS records
      </div>
    );
  }

  const filtered = filterType === 'ALL' ? records : records.filter(r => r.type === filterType);

  return (
    <div className="p-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as DnsRecordType | 'ALL')}
            className="bg-dark-elevated border border-dark-border rounded px-2 py-1 text-sm text-dark-text"
          >
            <option value="ALL">All Types</option>
            {DNS_TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <span className="text-xs text-dark-muted">{filtered.length} records</span>
        </div>

        {isLive && (
          <button
            onClick={() => { setShowAddForm(true); setError(null); }}
            className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm rounded transition-colors"
          >
            + Add Record
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Add form */}
      {showAddForm && (
        <DnsRecordForm
          onSubmit={async (input) => {
            try {
              setError(null);
              await onCreateRecord(zoneId, input);
              setShowAddForm(false);
            } catch (err: any) {
              setError(err.message);
            }
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {/* Records table */}
      <div className="border border-dark-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-dark-elevated text-dark-muted text-xs uppercase">
              <th className="px-3 py-2 text-left w-16">Type</th>
              <th className="px-3 py-2 text-left">Name</th>
              <th className="px-3 py-2 text-left">Content</th>
              <th className="px-3 py-2 text-center w-16">Proxy</th>
              <th className="px-3 py-2 text-right w-16">TTL</th>
              {isLive && <th className="px-3 py-2 text-right w-20">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((record) => (
              editingId === record.id ? (
                <tr key={record.id}>
                  <td colSpan={isLive ? 6 : 5} className="p-2">
                    <DnsRecordForm
                      initial={record}
                      onSubmit={async (input) => {
                        try {
                          setError(null);
                          await onUpdateRecord(zoneId, record.id, input);
                          setEditingId(null);
                        } catch (err: any) {
                          setError(err.message);
                        }
                      }}
                      onCancel={() => setEditingId(null)}
                    />
                  </td>
                </tr>
              ) : (
                <tr key={record.id} className="border-t border-dark-border hover:bg-dark-elevated/50">
                  <td className="px-3 py-2">
                    <span className="px-1.5 py-0.5 bg-dark-elevated rounded text-xs font-mono font-medium text-dark-text">
                      {record.type}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-dark-text truncate max-w-[160px]" title={record.name}>
                    {record.name}
                  </td>
                  <td className="px-3 py-2 font-mono text-dark-muted truncate max-w-[160px]" title={record.content}>
                    {record.content}
                  </td>
                  <td className="px-3 py-2 text-center">
                    {record.proxied ? (
                      <span className="text-orange-400" title="Proxied">&#9729;</span>
                    ) : (
                      <span className="text-dark-muted" title="DNS only">&#9729;</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right text-dark-muted font-mono text-xs">
                    {record.ttl === 1 ? 'Auto' : `${record.ttl}s`}
                  </td>
                  {isLive && (
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => { setEditingId(record.id); setError(null); }}
                        className="text-dark-muted hover:text-blue-400 mr-2 text-xs"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm(`Delete ${record.type} record for ${record.name}?`)) {
                            try {
                              setError(null);
                              await onDeleteRecord(zoneId, record.id);
                            } catch (err: any) {
                              setError(err.message);
                            }
                          }
                        }}
                        className="text-dark-muted hover:text-red-400 text-xs"
                      >
                        Del
                      </button>
                    </td>
                  )}
                </tr>
              )
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={isLive ? 6 : 5} className="px-3 py-8 text-center text-dark-muted">
                  No DNS records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!isLive && (
        <p className="mt-3 text-xs text-dark-muted text-center">
          Demo mode — start with --gateway flag to manage records
        </p>
      )}
    </div>
  );
};

// Inline form for add/edit
const DnsRecordForm: React.FC<{
  initial?: CloudflareDnsRecord;
  onSubmit: (input: CloudflareDnsRecordInput) => Promise<void>;
  onCancel: () => void;
}> = ({ initial, onSubmit, onCancel }) => {
  const [type, setType] = useState<DnsRecordType>(initial?.type || 'A');
  const [name, setName] = useState(initial?.name || '');
  const [content, setContent] = useState(initial?.content || '');
  const [proxied, setProxied] = useState(initial?.proxied ?? true);
  const [ttl, setTtl] = useState(initial?.ttl ?? 1);
  const [priority, setPriority] = useState(initial?.priority ?? 10);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        type,
        name,
        content,
        proxied: ['A', 'AAAA', 'CNAME'].includes(type) ? proxied : false,
        ttl,
        priority: type === 'MX' ? priority : undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-dark-elevated border border-dark-border rounded-lg p-3 mb-3 space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <div>
          <label className="text-xs text-dark-muted block mb-1">Type</label>
          <select value={type} onChange={e => setType(e.target.value as DnsRecordType)}
            className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-dark-text">
            {DNS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="col-span-3">
          <label className="text-xs text-dark-muted block mb-1">Name</label>
          <input value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. www"
            className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-dark-text font-mono" />
        </div>
      </div>

      <div>
        <label className="text-xs text-dark-muted block mb-1">Content</label>
        <input value={content} onChange={e => setContent(e.target.value)} required
          placeholder={type === 'A' ? '1.2.3.4' : type === 'CNAME' ? 'target.example.com' : 'value'}
          className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-dark-text font-mono" />
      </div>

      <div className="flex items-center gap-4">
        {['A', 'AAAA', 'CNAME'].includes(type) && (
          <label className="flex items-center gap-2 text-sm text-dark-text cursor-pointer">
            <input type="checkbox" checked={proxied} onChange={e => setProxied(e.target.checked)}
              className="rounded border-dark-border" />
            <span className={proxied ? 'text-orange-400' : ''}>Proxied</span>
          </label>
        )}
        <div className="flex items-center gap-2">
          <label className="text-xs text-dark-muted">TTL</label>
          <select value={ttl} onChange={e => setTtl(Number(e.target.value))}
            className="bg-dark-bg border border-dark-border rounded px-2 py-1 text-xs text-dark-text">
            <option value={1}>Auto</option>
            <option value={300}>5 min</option>
            <option value={3600}>1 hour</option>
            <option value={86400}>1 day</option>
          </select>
        </div>
        {type === 'MX' && (
          <div className="flex items-center gap-2">
            <label className="text-xs text-dark-muted">Priority</label>
            <input type="number" value={priority} onChange={e => setPriority(Number(e.target.value))}
              className="w-16 bg-dark-bg border border-dark-border rounded px-2 py-1 text-xs text-dark-text" />
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel}
          className="px-3 py-1.5 text-sm text-dark-muted hover:text-dark-text transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={submitting}
          className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-sm rounded transition-colors">
          {submitting ? 'Saving...' : initial ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};
