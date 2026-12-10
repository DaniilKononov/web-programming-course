export function getStorageKey(setId: string, baseUrl: string): string {
  return `draft-${encodeURIComponent(baseUrl)}-${setId}`;
}