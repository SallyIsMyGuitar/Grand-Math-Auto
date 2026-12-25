export const ENTWICKLUNG: string;
export const VERSIONSFORMAT: RegExp;
export function tagVon(zeitpunkt: string | undefined): string;
export function versionFuer(laeufe: { id: number; conclusion: string | null; run_started_at?: string }[], laufId: number): string;
export function buildVersion(wert: string | undefined): string;
