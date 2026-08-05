import { useRef, useState } from 'react';

export default function UploadComponent({ onUpload, isUploading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [owner, setOwner] = useState('');
  const [localError, setLocalError] = useState('');
  const fileInputRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedFile) {
      setLocalError('Selecione um arquivo para enviar.');
      return;
    }

    setLocalError('');

    try {
      await onUpload({ file: selectedFile, owner });
      setSelectedFile(null);
      setOwner('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch {
      // O erro principal é tratado no componente pai para centralizar feedback.
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);

    if (file) {
      setLocalError('');
    }
  }

  return (
    <section>
      <h2>Upload de documento</h2>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem', maxWidth: 480 }}>
        <label htmlFor="owner-input">Responsável</label>
        <input
          id="owner-input"
          type="text"
          value={owner}
          onChange={(event) => setOwner(event.target.value)}
          placeholder="Ex.: maria.silva"
          disabled={isUploading}
        />

        <label htmlFor="file-input">Arquivo</label>
        <input
          id="file-input"
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          disabled={isUploading}
        />

        {localError ? <p style={{ color: '#b91c1c', margin: 0 }}>{localError}</p> : null}

        <button type="submit" disabled={isUploading}>
          {isUploading ? 'Enviando...' : 'Enviar documento'}
        </button>
      </form>
    </section>
  );
}
