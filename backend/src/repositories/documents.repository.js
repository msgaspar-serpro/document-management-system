const crypto = require('node:crypto');

const documentsMetadata = [];

function saveDocumentMetadata({
  originalName,
  mimeType,
  size,
  storedFilename,
  storedFilePath,
  owner,
}) {
  const document = {
    id: crypto.randomUUID(),
    originalName,
    mimeType,
    size,
    owner,
    storedFilename,
    storedFilePath,
    uploadedAt: new Date().toISOString(),
  };

  documentsMetadata.push(document);
  return document;
}

function listDocumentsMetadata() {
  return documentsMetadata.map((document) => ({ ...document }));
}

function findDocumentById(id) {
  return documentsMetadata.find((document) => document.id === id) || null;
}

module.exports = {
  saveDocumentMetadata,
  listDocumentsMetadata,
  findDocumentById,
};