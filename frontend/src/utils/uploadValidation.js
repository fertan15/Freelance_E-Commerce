const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const deliverableTypes = new Set([
  'application/zip',
  'application/x-zip-compressed',
  'application/pdf',
  'application/json',
  'application/gzip',
  'application/x-tar',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/octet-stream',
]);
const blockedExtensions = new Set(['.exe', '.bat', '.cmd', '.sh', '.ps1', '.msi', '.dll', '.vbs', '.scr']);

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const DELIVERABLE_ACCEPT = '.zip,.pdf,.json,.gz,.tar,.docx,.txt,.md,.csv,.jpg,.jpeg,.png,.webp,application/octet-stream';

export function validateImageUpload(file) {
  if (!file) return 'Choose an image to upload.';
  if (!imageTypes.has(file.type)) return 'Only JPEG, PNG, and WebP images are allowed.';
  if (file.size > 5 * 1024 * 1024) return 'Image must be 5 MB or smaller.';
  return '';
}

export function validateDeliverableUpload(file) {
  if (!file) return 'Choose a deliverable file.';
  const extension = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
  if (blockedExtensions.has(extension)) return `Executable files (${extension}) are not allowed.`;
  if (!deliverableTypes.has(file.type)) return 'Choose a ZIP, PDF, image, text, JSON, CSV, TAR, or DOCX file.';
  if (file.size > 25 * 1024 * 1024) return 'Deliverables must be 25 MB or smaller.';
  return '';
}
