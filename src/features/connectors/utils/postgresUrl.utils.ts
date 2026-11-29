// src/features/connectors/utils/postgresUrl.utils.ts
// Pure parser for postgresql:// connection strings used by PostgresConnector smart-paste.

import { MODAL_UX } from '../../../shared/constants/constants';

export interface ParsedPostgresUrl {
  host: string;
  port: string;
  database: string;
  user: string;
  password: string;
  ssl: boolean;
}

export function parsePostgresConnectionUrl(raw: string): ParsedPostgresUrl | null {
  const trimmed = raw.trim();
  if (!/^postgres(ql)?:\/\//i.test(trimmed)) return null;

  try {
    const normalized = trimmed.replace(/^postgres(ql)?:\/\//i, 'http://');
    const url = new URL(normalized);
    if (!url.hostname) return null;

    const sslMode = url.searchParams.get('sslmode')?.toLowerCase();
    return {
      host: url.hostname,
      port: url.port || String(MODAL_UX.POSTGRES_DEFAULT_PORT),
      database: url.pathname.replace(/^\//, ''),
      user: decodeURIComponent(url.username || ''),
      password: decodeURIComponent(url.password || ''),
      ssl: sslMode !== 'disable' && sslMode !== 'false',
    };
  } catch {
    return null;
  }
}
