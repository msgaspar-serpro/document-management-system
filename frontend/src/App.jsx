import { useCallback, useEffect, useState } from 'react';
import DocumentList from './components/DocumentList.jsx';
import UploadComponent from './components/UploadComponent.jsx';
import { downloadDocument, listDocuments, uploadDocument } from './services/documentsApi.js';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [downloadingDocumentId, setDownloadingDocumentId] = useState(null);
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState('');

  const refreshDocuments = useCallback(async () => {
    setIsLoadingDocuments(true);

    try {
      const documentsResponse = await listDocuments();
      setDocuments(documentsResponse);
    } catch (error) {
      setFeedbackError(error.message || 'Falha ao listar documentos.');
    } finally {
      setIsLoadingDocuments(false);
    }
  }, []);

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);

  async function handleUpload(payload) {
    setFeedbackError('');
    setFeedbackSuccess('');
    setIsUploading(true);

    try {
      await uploadDocument(payload);
      setFeedbackSuccess('Documento enviado com sucesso.');
      await refreshDocuments();
    } catch (error) {
      const message = error.message || 'Falha ao enviar documento.';
      setFeedbackError(message);
      throw error;
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDownload(document) {
    setFeedbackError('');
    setFeedbackSuccess('');
    setDownloadingDocumentId(document.id);

    try {
      await downloadDocument(document.id, document.originalName);
      setFeedbackSuccess('Download iniciado com sucesso.');
    } catch (error) {
      setFeedbackError(error.message || 'Falha ao baixar documento.');
    } finally {
      setDownloadingDocumentId(null);
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem', maxWidth: 1080, margin: '0 auto' }}>
      <h1>Document Management System</h1>

      {feedbackError ? <p style={{ color: '#b91c1c' }}>{feedbackError}</p> : null}
      {feedbackSuccess ? <p style={{ color: '#15803d' }}>{feedbackSuccess}</p> : null}

      <div style={{ display: 'grid', gap: '2rem', marginTop: '1.5rem' }}>
        <UploadComponent onUpload={handleUpload} isUploading={isUploading} />

        <DocumentList
          documents={documents}
          isLoading={isLoadingDocuments}
          onDownload={handleDownload}
          downloadingDocumentId={downloadingDocumentId}
        />
      </div>
    </main>
  );
}
