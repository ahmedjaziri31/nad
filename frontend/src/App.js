import React, { useState } from "react";
import axios from "axios";
import DropZone from "./components/DropZone";
import FilePreview from "./components/FilePreview";
import ChatPanel from "./components/ChatPanel";

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [downloadLink, setDownloadLink] = useState(null);
  const [downloadName, setDownloadName] = useState("");

  const sendToBackend = async (file, action) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (file.type === "application/pdf") {
        formData.append("action", "resumer");
      } else if (file.type.startsWith("image/")) {
        formData.append("action", "decrire");
      }

      const response = await axios.post(
        "http://localhost:3001/analyze",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          responseType: "blob",
        }
      );

      // Créer URL pour le blob reçu
      const blob = new Blob([response.data], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const name = `${action}_${file.name}.txt`;

      setDownloadLink(url);
      setDownloadName(name);
    } catch (error) {
      console.error("Erreur lors de l’envoi au backend :", error);
      alert("Une erreur est survenue. Vérifie ton backend !");
    }
  };

  // Fonction pour réinitialiser le lien de téléchargement
  const resetDownloadLink = () => {
    if (downloadLink) {
      URL.revokeObjectURL(downloadLink); // Libérer la mémoire
    }
    setDownloadLink(null);
    setDownloadName("");
  };

  return (
    <div className="container-fluid mt-4">
      <div className="row g-3">
        
        <div className="col-md-4">
          <DropZone
            files={files}
            onFilesAdded={setFiles}
            onFileSelected={setSelectedFile}
          />
        </div>
        
        <div className="col-md-4">
          <FilePreview selectedFile={selectedFile} />
        </div>
       
        <div className="col-md-4">
          <ChatPanel
            selectedFile={selectedFile}
            onSendRequest={sendToBackend}
            downloadLink={downloadLink}
            downloadName={downloadName}
            onResetDownload={resetDownloadLink}  // Commentaire JS hors JSX
          />
        </div>
      </div>
    </div>
  );
}

export default App;
