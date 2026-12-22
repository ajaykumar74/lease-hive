export function uniqueLeadName(): string {
  return `E2E Lead ${new Date().toISOString().replace(/[-:.TZ]/g, '')}-${Math.random().toString(36).slice(2, 8)}`;
}
