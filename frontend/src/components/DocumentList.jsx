import DownloadButton from './DownloadButton.jsx';

function formatBytes(sizeInBytes) {
  if (!Number.isFinite(sizeInBytes)) {
    return '-';
  }

  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  const sizeInKb = sizeInBytes / 1024;
  if (sizeInKb < 1024) {
    return `${sizeInKb.toFixed(1)} KB`;
  }

  return `${(sizeInKb / 1024).toFixed(1)} MB`;
}

function formatDate(isoDate) {
  if (!isoDate) {
    return '-';
  }

  return new Date(isoDate).toLocaleString('pt-BR');
}

export default function DocumentList({ documents, isLoading, onDownload, downloadingDocumentId }) {
  return (
    <section>
      <h2>Documentos</h2>

      {isLoading ? <p>Carregando documentos...</p> : null}

      {!isLoading && documents.length === 0 ? <p>Nenhum documento enviado até agora.</p> : null}

      {documents.length > 0 ? (
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th align="left">Nome</th>
              <th align="left">Responsável</th>
              <th align="left">Tamanho</th>
              <th align="left">Data de upload</th>
              <th align="left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((document) => (
              <tr key={document.id}>
                <td>{document.originalName}</td>
                <td>{document.owner || 'anonymous'}</td>
                <td>{formatBytes(document.size)}</td>
                <td>{formatDate(document.uploadedAt)}</td>
                <td>
                  <DownloadButton
                    document={document}
                    onDownload={onDownload}
                    isDownloading={downloadingDocumentId === document.id}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </section>
  );
}
