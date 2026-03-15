import React from 'react';
import type { CloudflareSslSettings, SslMode } from '../../types';

interface SslTabProps {
  ssl: CloudflareSslSettings | null;
  zoneId: string | null;
  isLive: boolean;
  onSetSslMode: (zoneId: string, mode: SslMode) => Promise<void>;
}

const SSL_MODES: { mode: SslMode; label: string; desc: string }[] = [
  { mode: 'off', label: 'Off', desc: 'No encryption. Not recommended.' },
  { mode: 'flexible', label: 'Flexible', desc: 'Encrypts between visitor and Cloudflare. Origin can be HTTP.' },
  { mode: 'full', label: 'Full', desc: 'Encrypts end-to-end. Origin needs a certificate (self-signed OK).' },
  { mode: 'strict', label: 'Full (Strict)', desc: 'Encrypts end-to-end. Origin needs a valid, trusted certificate.' },
];

export const SslTab: React.FC<SslTabProps> = ({ ssl, zoneId, isLive, onSetSslMode }) => {
  if (!zoneId || !ssl) {
    return (
      <div className="p-6 text-center text-dark-muted">
        Select a domain to view SSL settings
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      {/* SSL Mode */}
      <div>
        <h3 className="text-sm font-medium text-dark-text mb-3">SSL/TLS Encryption Mode</h3>
        <div className="grid grid-cols-2 gap-3">
          {SSL_MODES.map(({ mode, label, desc }) => (
            <button
              key={mode}
              onClick={async () => {
                if (isLive && zoneId) {
                  try {
                    await onSetSslMode(zoneId, mode);
                  } catch {
                    // error handled by hook
                  }
                }
              }}
              disabled={!isLive}
              className={`p-3 rounded-lg border text-left transition-all ${
                ssl.mode === mode
                  ? 'border-orange-500 bg-orange-500/10'
                  : 'border-dark-border bg-dark-elevated hover:border-dark-muted'
              } ${!isLive ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-3 h-3 rounded-full border-2 ${
                  ssl.mode === mode ? 'border-orange-500 bg-orange-500' : 'border-dark-muted'
                }`} />
                <span className="text-sm font-medium text-dark-text">{label}</span>
              </div>
              <p className="text-xs text-dark-muted ml-5">{desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Certificate Status */}
      <div>
        <h3 className="text-sm font-medium text-dark-text mb-3">Certificate Status</h3>
        <div className="bg-dark-elevated rounded-lg p-4 border border-dark-border">
          <div className="flex items-center gap-3 mb-3">
            <CertStatusBadge status={ssl.certificateStatus} />
            <span className="text-sm text-dark-text">{ssl.zoneName}</span>
          </div>

          {ssl.mode === 'off' && (
            <p className="text-xs text-amber-400">
              SSL is disabled. Your site is not using HTTPS encryption.
            </p>
          )}
        </div>
      </div>

      {/* Edge Certificates */}
      {ssl.edgeCertificates.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-dark-text mb-3">
            Edge Certificates
            <span className="ml-2 text-xs text-dark-muted font-normal">
              (managed by Cloudflare)
            </span>
          </h3>
          <div className="space-y-3">
            {ssl.edgeCertificates.map((cert) => (
              <div key={cert.id} className="bg-dark-elevated rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <CertStatusBadge status={cert.status === 'active' ? 'active' : cert.status === 'expired' ? 'expired' : 'pending'} />
                    <span className="text-xs text-dark-muted uppercase">{cert.type}</span>
                  </div>
                  <span className="text-xs text-dark-muted">
                    Issuer: {cert.issuer}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-dark-muted">
                    <span className="text-dark-text">Hosts: </span>
                    {cert.hosts.join(', ')}
                  </div>
                  {cert.expiresOn && (
                    <div className="text-xs text-dark-muted">
                      <span className="text-dark-text">Expires: </span>
                      {formatDate(cert.expiresOn)}
                      {isExpiringSoon(cert.expiresOn) && (
                        <span className="ml-2 text-amber-400">Expiring soon</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Origin Certificates */}
      {ssl.originCertificates.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-dark-text mb-3">Origin Certificates</h3>
          <div className="space-y-3">
            {ssl.originCertificates.map((cert) => (
              <div key={cert.id} className="bg-dark-elevated rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-dark-muted uppercase">{cert.requestType}</span>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-dark-muted">
                    <span className="text-dark-text">Hosts: </span>
                    {cert.hosts.join(', ')}
                  </div>
                  <div className="text-xs text-dark-muted">
                    <span className="text-dark-text">Expires: </span>
                    {formatDate(cert.expiresOn)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isLive && (
        <p className="text-xs text-dark-muted text-center">
          Demo mode — start with --gateway flag to manage SSL settings
        </p>
      )}
    </div>
  );
};

const CertStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    active: 'bg-green-500/20 text-green-400',
    pending: 'bg-amber-500/20 text-amber-400',
    expired: 'bg-red-500/20 text-red-400',
    none: 'bg-gray-500/20 text-gray-400',
    pending_validation: 'bg-amber-500/20 text-amber-400',
  };

  const labels: Record<string, string> = {
    active: 'Active',
    pending: 'Pending',
    expired: 'Expired',
    none: 'No Certificate',
    pending_validation: 'Pending Validation',
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || styles.none}`}>
      {labels[status] || status}
    </span>
  );
};

function formatDate(iso: string): string {
  if (!iso) return 'N/A';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch {
    return iso;
  }
}

function isExpiringSoon(iso: string): boolean {
  if (!iso) return false;
  const expires = new Date(iso).getTime();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  return expires - Date.now() < thirtyDays;
}
