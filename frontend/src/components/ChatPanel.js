import React, { useState, useEffect } from "react";

function ChatPanel({ selectedFile, onSendRequest, downloadLink, downloadName }) {
  const [messages, setMessages] = useState([]);

  // Initialisation / mise à jour des questions selon le fichier sélectionné
  useEffect(() => {
    if (!selectedFile) {
      setMessages([{ id: 0, text: "Bienvenue dans le chat. Sélectionne un fichier pour commencer." }]);
    } else if (selectedFile.type === "application/pdf") {
      setMessages([
        { id: 1, text: "Tu veux un résumé de ce PDF ?" },
        { id: 2, text: "Oui", isButton: true }
      ]);
    } else if (selectedFile.type.startsWith("image/")) {
      setMessages([
        { id: 1, text: "Tu veux une description de cette image ?" },
        { id: 2, text: "Oui", isButton: true }
      ]);
    } else {
      setMessages([{ id: 1, text: "Type de fichier non supporté pour résumé ou description." }]);
    }
  }, [selectedFile]);

  const handleYesClick = () => {
    if (!selectedFile) return;
    const action = selectedFile.type === "application/pdf" ? "resumer" : "description";
    onSendRequest(selectedFile, action);
    setMessages(prev => [
      ...prev,
      { id: prev.length, text: `Envoi en cours pour ${action}...` }
    ]);
  };

  return (
    <div
      style={{
        height: "400px",
        border: "2px solid #ccc",
        borderRadius: "8px",
        padding: "10px",
        backgroundColor: "#f8f9fa",
        overflowY: "auto",
        userSelect: "none",
      }}
    >
      {messages.map(msg =>
        msg.isButton ? (
          <button
            key={msg.id}
            style={{
              marginTop: "10px",
              padding: "5px 15px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
            onClick={handleYesClick}
          >
            {msg.text}
          </button>
        ) : (
          <p key={msg.id} style={{ margin: "10px 0" }}>{msg.text}</p>
        )
      )}

      {/* Lien de téléchargement lorsqu’il est disponible */}
      {downloadLink && (
        <p style={{ marginTop: "15px" }}>
          <a href={downloadLink} download={downloadName}>
            Télécharger le fichier .txt
          </a>
        </p>
      )}
    </div>
  );
}

export default ChatPanel;
