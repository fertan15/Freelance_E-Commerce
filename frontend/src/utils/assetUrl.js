const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
const assetBase = import.meta.env.VITE_ASSET_BASE_URL || new URL(apiBase, window.location.origin).origin;

export function resolveAssetUrl(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${assetBase.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}
