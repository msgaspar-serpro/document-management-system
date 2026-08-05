const API_PREFIX = '/api';

async function readErrorResponse(response) {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    const data = await response.json();
    return data.message || 'Falha na requisição.';
  }

  const text = await response.text();
  return text || 'Falha na requisição.';
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_PREFIX}${path}`, options);

  if (!response.ok) {
    const message = await readErrorResponse(response);
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

function parseFilenameFromContentDisposition(contentDisposition) {
  if (!contentDisposition) {
    return null;
  }

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }

  const asciiMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  return asciiMatch?.[1] || null;
}

export async function uploadDocument({ file, owner }) {
  const formData = new FormData();
  formData.append('file', file);

  const normalizedOwner = owner?.trim();
  if (normalizedOwner) {
    formData.append('owner', normalizedOwner);
  }

  return requestJson('/upload', {
    method: 'POST',
    body: formData,
  });
}

export function listDocuments() {
  return requestJson('/documents');
}

export async function downloadDocument(documentId, fallbackFilename) {
  const response = await fetch(`${API_PREFIX}/documents/${documentId}/download`);

  if (!response.ok) {
    const message = await readErrorResponse(response);
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  const blob = await response.blob();
  const contentDisposition = response.headers.get('content-disposition');
  const resolvedFilename =
    parseFilenameFromContentDisposition(contentDisposition) || fallbackFilename || 'documento';

  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = resolvedFilename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}
