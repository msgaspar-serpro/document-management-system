const documentsRepository = require('../repositories/documents.repository');

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function createDocument({ file, owner }) {
  if (!file) {
    throw createHttpError(400, 'Arquivo é obrigatório para upload.');
  }

  const normalizedOwner = owner && String(owner).trim() ? String(owner).trim() : 'anonymous';

  return documentsRepository.saveDocumentMetadata({
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    storedFilename: file.filename,
    storedFilePath: file.path,
    owner: normalizedOwner,
  });
}

function listDocuments() {
  return documentsRepository.listDocumentsMetadata().map((document) => ({
    id: document.id,
    originalName: document.originalName,
    mimeType: document.mimeType,
    size: document.size,
    owner: document.owner,
    uploadedAt: document.uploadedAt,
  }));
}

function getDocumentDownloadById(id) {
  if (!id) {
    throw createHttpError(400, 'ID do documento é obrigatório.');
  }

  const document = documentsRepository.findDocumentById(id);

  if (!document) {
    throw createHttpError(404, 'Documento não encontrado.');
  }

  return {
    id: document.id,
    originalName: document.originalName,
    storedFilePath: document.storedFilePath,
  };
}

module.exports = {
  createDocument,
  listDocuments,
  getDocumentDownloadById,
};