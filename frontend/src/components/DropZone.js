import React, { useState, useRef, useEffect } from 'react';
import config from '../config/config';

const maxFilesPerDrop = config.maxFilesPerDrop;
const maxFileSizeBytes = config.maxFileSizeMB * 1024 * 1024; // conversion en octets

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
    let fileArray = Array.from(files);

    if (fileArray.length > maxFilesPerDrop) {
      alert(`You can only drop up to ${maxFilesPerDrop} files at once.`);
      return; // Ne rien ajouter si trop de fichiers
    }

    // Filtrer fichiers valides (PDF ou images)
    const validFiles = fileArray.filter(
      (file) => file.type === 'application/pdf' || file.type.startsWith('image/')
    );

    // Trouver fichiers invalides (type)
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

    // Vérifier la taille de chaque fichier valide, rejeter les trop gros
    const oversizedFiles = validFiles.filter(file => file.size > maxFileSizeBytes);
    if (oversizedFiles.length > 0) {
      alert(
        `These files are too large (max ${config.maxFileSizeMB} MB): ${oversizedFiles
          .map((f) => f.name)
          .join(', ')}`
      );
    }

    // Garder uniquement les fichiers valides et dans la limite de taille
    const filteredFiles = validFiles.filter(file => file.size <= maxFileSizeBytes);

    if (filteredFiles.length === 0) {
      return; // Aucun fichier valide après filtrage taille
    }

    const updatedList = [...localFiles, ...filteredFiles];
    setLocalFiles(updatedList);
    onFilesAdded(updatedList);
    setCurrentPage(1);
  };

  const handleDrop = (e) => {
    e.preventDefault();

    if (e.dataTransfer.files.length > maxFilesPerDrop) {
      alert(`You can only drop up to ${maxFilesPerDrop} files at once.`);
      return;
    }

    handleFiles(e.dataTransfer.files);
  };

  const handleClickUpload = () => {
    fileInputRef.current.click();
  };

  const handleDelete = (indexToDelete) => {
    const deletedFile = localFiles[indexToDelete];
    
    // Confirmation simple avant suppression
    const confirmed = window.confirm(`Voulez-vous vraiment supprimer "${deletedFile.name}" ?`);
    if (!confirmed) return; // Annuler si pas confirmé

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
        <span>Cliquer ou Drag and Drop les fichiers ici (max {maxFilesPerDrop} fichiers par drop)</span>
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
            📝 {file.name}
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
