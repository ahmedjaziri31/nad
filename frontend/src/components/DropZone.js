import React, { useState, useRef, useEffect } from 'react';
import config from '../config/config';

const maxFilesPerDrop = config.maxFilesPerDrop;

function DropZone({ files, onFilesAdded, onFileSelected, onFileDeleted }) {
  const [localFiles, setLocalFiles] = useState(files || []);
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef = useRef(null);

  const filesPerPage = 5;
  const totalPages = Math.ceil(localFiles.length / filesPerPage);


  // Sync localFiles si parent change files
  useEffect(() => {
    setLocalFiles(files || []);
  }, [files]);

  const handleFiles = (files) => {
    const fileArray = Array.from(files);

    if (fileArray.length > maxFilesPerDrop) {
      alert(`You can only drop up to ${maxFilesPerDrop} files at once.`);
      return; // Ne rien ajouter si trop de fichiers
    }

    // Filtrer fichiers valides (PDF ou images)
    const validFiles = fileArray.filter(
      (file) => file.type === 'application/pdf' || file.type.startsWith('image/')
    );

    // Trouver fichiers invalides
    const invalidFiles = fileArray.filter(
      (file) => !(file.type === 'application/pdf' || file.type.startsWith('image/'))
    );

    if (invalidFiles.length > 0) {
      alert(
        `These files were ignored (not PDF/image): ${invalidFiles
          .map((f) => f.name)
          .join(', ')}`
      );
    }

    if (validFiles.length === 0) {
      return; // Aucun fichier valide
    }

    const updatedList = [...localFiles, ...validFiles];
    setLocalFiles(updatedList);
    onFilesAdded(updatedList);
    setCurrentPage(1);
  };

  const handleDrop = (e) => {
    e.preventDefault();

    if (e.dataTransfer.files.length > maxFilesPerDrop) {
      alert(`You can only drop up to ${maxFilesPerDrop} files at once.`);
      return; // Ignore tout le drop
    }

    handleFiles(e.dataTransfer.files);
  };

  const handleClickUpload = () => {
    fileInputRef.current.click();
  };

  const handleDelete = (indexToDelete) => {
    const deletedFile = localFiles[indexToDelete];
    const updatedFiles = localFiles.filter((_, i) => i !== indexToDelete);
    setLocalFiles(updatedFiles);
    onFilesAdded(updatedFiles);

    if (onFileDeleted) {
      onFileDeleted(deletedFile);
    }

    const newTotalPages = Math.ceil(updatedFiles.length / filesPerPage);
    if (currentPage > newTotalPages) {
      setCurrentPage(newTotalPages || 1);
    }
  };

  const startIndex = (currentPage - 1) * filesPerPage;
  const endIndex = startIndex + filesPerPage;
  const currentFiles = localFiles.slice(startIndex, endIndex);

  return (
    <div>
      <div
        onClick={handleClickUpload}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        style={{
          height: '150px',
          border: '2px dashed #007bff',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8f9fa',
          cursor: 'pointer',
        }}
      >
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          multiple
          accept="application/pdf,image/*"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <span>Click or Drag & Drop files here (max {maxFilesPerDrop} files per drop)</span>
      </div>

      <div className="mt-3">
        {currentFiles.map((file, index) => (
          <div
            key={startIndex + index}
            className="p-2 border rounded mb-2 bg-white d-flex justify-content-between align-items-center"
          >
            <span
              style={{ cursor: 'pointer' }}
              onClick={() => onFileSelected(file)}
            >
              {file.name}
            </span>
            <button
              onClick={() => handleDelete(startIndex + index)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer',
              }}
              title="Delete"
            >
              🗑️
            </button>
          </div>
        ))}

        {totalPages > 1 && (
          <div className="d-flex justify-content-between align-items-center mt-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="btn btn-outline-primary btn-sm"
            >
              ⬅️ Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="btn btn-outline-primary btn-sm"
            >
              Next ➡️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default DropZone;
