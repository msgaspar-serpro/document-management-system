const documentsService = require('../services/documents.service');

async function uploadDocument(req, res, next) {
  try {
    const document = documentsService.createDocument({
      file: req.file,
      owner: req.body?.owner,
    });

    return res.status(201).json(document);
  } catch (error) {
    return next(error);
  }
}

async function listDocuments(req, res, next) {
  try {
    const documents = documentsService.listDocuments();
    return res.json(documents);
  } catch (error) {
    return next(error);
  }
}

async function downloadDocument(req, res, next) {
  try {
    const { id } = req.params;
    const document = documentsService.getDocumentDownloadById(id);

    return res.download(document.storedFilePath, document.originalName, (error) => {
      if (error && !res.headersSent) {
        next(error);
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  uploadDocument,
  listDocuments,
  downloadDocument,
};