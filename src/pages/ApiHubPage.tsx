import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Play, RefreshCw, Terminal, Wifi } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { pingAllNfzApis, subscribeApiLogs } from '../services/nfzApi';
import type { ApiRequestLog } from '../types/nfz';

const SAMPLE_ENDPOINTS = [
  {
    service: 'jgp' as const,
    label: 'Świadczenia — Słownik sekcji (1a)',
    proxyPath: '/api/jgp/sections?catalog=1a&limit=10&format=json',
    publicUrl: 'https://api.nfz.gov.pl/app-stat-api-jgp/sections?catalog=1a&limit=10&format=json',
  },
  {
    service: 'jgp' as const,
    label: 'Świadczenia — Indeks tabel (E10 OZW)',
    proxyPath: '/api/jgp/index-of-tables?catalog=1a&name=5.51.01.0005010&format=json',
    publicUrl: 'https://api.nfz.gov.pl/app-stat-api-jgp/index-of-tables?catalog=1a&name=5.51.01.0005010&format=json',
  },
  {
    service: 'ra' as const,
    label: 'Refundacja apteczna — TOP 10 wartości (2024)',
    proxyPath: '/api/ra/value-top-of-provisions?dateFrom=2024-01&dateTo=2024-12&format=json',
    publicUrl: 'https://api.nfz.gov.pl/app-stat-api-ra/value-top-of-provisions?dateFrom=2024-01&dateTo=2024-12&format=json',
  },
  {
    service: 'ra' as const,
    label: 'Refundacja apteczna — Miesięczne 2024',
    proxyPath: '/api/ra/monthly-provisions?dateFrom=2024-01&dateTo=2024-12&format=json',
    publicUrl: 'https://api.nfz.gov.pl/app-stat-api-ra/monthly-provisions?dateFrom=2024-01&dateTo=2024-12&format=json',
  },
  {
    service: 'pl' as const,
    label: 'Programy lekowe — Miesięczne 2024',
    proxyPath: '/api/pl/monthly-drug-costs?dateFrom=2024-01&dateTo=2024-12&format=json',
    publicUrl: 'https://api.nfz.gov.pl/app-stat-api-pl/monthly-drug-costs?dateFrom=2024-01&dateTo=2024-12&format=json',
  },
  {
    service: 'ch' as const,
    label: 'Chemioterapia — Miesięczne 2024',
    proxyPath: '/api/ch/monthly-provisions?dateFrom=2024-01&dateTo=2024-12&format=json',
    publicUrl: 'https://api.nfz.gov.pl/app-stat-api-ch/monthly-provisions?dateFrom=2024-01&dateTo=2024-12&format=json',
  },
];

export const ApiHubPage: React.FC = () => {
  const [logs, setLogs] = useState<ApiRequestLog[]>([]);
  const [status, setStatus] = useState<Record<'jgp' | 'ra' | 'pl' | 'ch', { ok: boolean; ms: number; version: string }> | null>(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState(SAMPLE_ENDPOINTS[2]);
  const [responseText, setResponseText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [lastLatency, setLastLatency] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const unsub = subscribeApiLogs(setLogs);
    pingAllNfzApis().then(setStatus);
    return unsub;
  }, []);

  const runLiveRequest = async (ep = selectedEndpoint) => {
    setSelectedEndpoint(ep);
    setLoading(true);
    setResponseText('');
    const start = performance.now();
    try {
      const targetUrl = import.meta.env.PROD ? ep.publicUrl : ep.proxyPath;
      const res = await fetch(targetUrl);
      const ms = Math.round(performance.now() - start);
      setLastLatency(ms);
      const json = await res.json();
      setResponseText(JSON.stringify(json, null, 2).slice(0, 12000));
    } catch (e: any) {
      setResponseText(`Błąd połączenia z API: ${e?.message || 'Timeout / brak sieci'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runLiveRequest(SAMPLE_ENDPOINTS[2]);
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-blue-400">Otwarte Dane · REST JSON</span>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Eksplorator publicznych API</h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
            Sprawdzaj na żywo odpowiedzi JSON z czterech otwartych punktów końcowych oraz historię zapytań bieżącej sesji.
          </p>
        </div>
        <button
          type="button"
          onClick={() => pingAllNfzApis().then(setStatus)}
          className="glass-panel inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition hover:border-blue-400/40"
        >
          <RefreshCw className="h-3.5 w-3.5 text-blue-400" /> Odśwież status
        </button>
      </div>

      {/* 4 API Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            { id: 'jgp', title: 'Statystyki świadczeń', url: 'https://api.nfz.gov.pl/app-stat-api-jgp/' },
            { id: 'ra', title: 'Refundacja apteczna', url: 'https://api.nfz.gov.pl/app-stat-api-ra/' },
            { id: 'pl', title: 'Programy lekowe', url: 'https://api.nfz.gov.pl/app-stat-api-pl/' },
            { id: 'ch', title: 'Chemioterapia', url: 'https://api.nfz.gov.pl/app-stat-api-ch/' },
          ] as const
        ).map((item) => {
          const st = status?.[item.id];
          return (
            <GlassCard key={item.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[var(--text-muted)]">app-stat-api-{item.id}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    st?.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/5 text-[var(--text-muted)]'
                  }`}
                >
                  <Wifi className="h-3 w-3" /> {st ? (st.ok ? `${st.ms} ms` : 'offline') : '...'}
                </span>
              </div>
              <div className="mt-2 font-display text-sm font-semibold">{item.title}</div>
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs text-blue-400 hover:underline"
              >
                Dokumentacja Swagger <ExternalLink className="h-3 w-3" />
              </a>
            </GlassCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard className="p-5 lg:col-span-4">
          <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold">
            <Terminal className="h-4 w-4 text-blue-400" /> Przykładowe zapytania
          </h2>
          <div className="space-y-1.5">
            {SAMPLE_ENDPOINTS.map((ep) => (
              <button
                key={ep.proxyPath}
                type="button"
                onClick={() => runLiveRequest(ep)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                  selectedEndpoint.proxyPath === ep.proxyPath
                    ? 'border-blue-400/45 bg-blue-500/12 font-medium'
                    : 'border-white/5 bg-white/[0.03] hover:border-white/20'
                }`}
              >
                <span>{ep.label}</span>
                <Play className="h-3 w-3 shrink-0 text-blue-400" />
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard strong className="p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold">{selectedEndpoint.label}</div>
              <div className="truncate font-mono text-[11px] text-[var(--text-muted)]">{selectedEndpoint.publicUrl}</div>
            </div>
            <div className="flex items-center gap-2">
              {lastLatency !== null && (
                <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                  200 OK · {lastLatency} ms
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(selectedEndpoint.publicUrl).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs hover:border-white/25"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                Kopiuj URL
              </button>
            </div>
          </div>
          <pre className="max-h-[400px] overflow-auto rounded-xl border border-white/10 bg-slate-950/85 p-4 font-mono text-xs leading-relaxed text-slate-200">
            {loading ? '// Pobieranie odpowiedzi JSON...' : responseText}
          </pre>
        </GlassCard>
      </div>

      {logs.length > 0 && (
        <GlassCard className="p-5">
          <h2 className="mb-3 font-display text-sm font-semibold">Ostatnie zapytania w tej sesji ({logs.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[var(--text-muted)]">
                  <th className="py-2 pr-4">Czas</th>
                  <th className="py-2 pr-4">API</th>
                  <th className="py-2 pr-4">Endpoint</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Opóźnienie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {logs.slice(0, 12).map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-4 text-[var(--text-muted)]">{l.timestamp}</td>
                    <td className="py-2 pr-4 uppercase text-blue-400">{l.service}</td>
                    <td className="py-2 pr-4">{l.endpoint}</td>
                    <td className="py-2 pr-4">
                      <span className={`rounded px-2 py-0.5 text-[10px] ${l.status === 'live' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="py-2 text-right">{l.latencyMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
