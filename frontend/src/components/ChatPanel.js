import React, { useState, useEffect } from "react";

function ChatPanel({ selectedFile, onSendRequest, downloadLink, downloadName, onResetDownload }) {
  const [messages, setMessages] = useState([]);
  const [uploadingMessageId, setUploadingMessageId] = useState(null);

  useEffect(() => {
    setUploadingMessageId(null);

    if (!selectedFile) {
      setMessages([
        { id: 0, text: "Bienvenue dans le chat. Sélectionne un fichier pour commencer.", isBubble: true }
      ]);
    } else if (selectedFile.type === "application/pdf") {
      setMessages([
        { id: 1, text: "Tu veux un résumé de ce PDF ?", isBubble: true },
        { id: 2, text: "Oui", isButton: true }
      ]);
    } else if (selectedFile.type.startsWith("image/")) {
      setMessages([
        { id: 1, text: "Tu veux une description de cette image ?", isBubble: true },
        { id: 2, text: "Oui", isButton: true }
      ]);
    } else {
      setMessages([
        { id: 1, text: "Type de fichier non supporté pour résumé ou description.", isBubble: true }
      ]);
    }
  }, [selectedFile]);

  useEffect(() => {
    if (downloadLink && uploadingMessageId !== null) {
      setMessages((prevMessages) =>
        prevMessages.filter((msg) => msg.id !== uploadingMessageId)
      );
      setUploadingMessageId(null);
    }
  }, [downloadLink, uploadingMessageId]);

  const handleYesClick = () => {
    if (!selectedFile) return;

    if (onResetDownload) {
      onResetDownload();
    }

    const action = selectedFile.type === "application/pdf" ? "resumer" : "description";
    onSendRequest(selectedFile, action);

    const newId = messages.length + 1;
    setMessages((prev) => [
      ...prev,
      { id: newId, text: `Envoi en cours pour ${action}...`, isBubble: true }
    ]);
    setUploadingMessageId(newId);
  };

  return (
    <div
      style={{
        height: "400px",
        border: "2px solid #ccc",
        borderRadius: "8px",
        padding: "10px",
        backgroundColor: "#f8f9fa",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        userSelect: "none"
      }}
    >
      <div style={{ fontSize: "3rem", textAlign: "center", marginBottom: "10px" }}>
        🤖
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {messages.map(msg => {
          if (msg.isButton) {
            return (
              <button
                key={msg.id}
                onClick={handleYesClick}
                style={{
                  alignSelf: "flex-end",
                  padding: "8px 16px",
                  backgroundColor: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "20px",
                  cursor: "pointer"
                }}
              >
                {msg.text}
              </button>
            );
          } else {
            return (
              <div
                key={msg.id}
                style={{
                  maxWidth: "80%",
                  padding: "10px 15px",
                  backgroundColor: "#e1ffc7",
                  borderRadius: "15px",
                  alignSelf: msg.id % 2 === 0 ? "flex-end" : "flex-start"
                }}
              >
                <p style={{ margin: 0 }}>{msg.text}</p>
              </div>
            );
          }
        })}
      </div>

      {downloadLink && (
        <div style={{ marginTop: "auto", textAlign: "center" }}>
          <a href={downloadLink} download={downloadName}>
            📥 Télécharger le fichier .txt
          </a>
        </div>
      )}
    </div>
  );
}

export default ChatPanel;
