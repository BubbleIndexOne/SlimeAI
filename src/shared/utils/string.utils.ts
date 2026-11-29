// src/shared/utils/string.utils.ts
// Pure string utilities.

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return `${str.slice(0, maxLen - 1)}…`;
}

export function maskApiKey(preview: string | null | undefined): string {
  if (!preview) return '••••••••';
  return preview;
}

export function getUserDisplayName(profile: {
  display_name?: string | null;
  first_name: string;
  last_name?: string | null;
}): string {
  if (profile.display_name) return profile.display_name;
  if (profile.last_name) return `${profile.first_name} ${profile.last_name}`;
  return profile.first_name;
}
