//filepreviw
import React from "react";

function FilePreview({ selectedFile }) {
  if (!selectedFile) {
    return (
      <div className="p-3 border rounded bg-light">
        <p>No file selected</p>
      </div>
    );
  }

  const isImage = selectedFile.type.startsWith("image/");
  const isText = selectedFile.type.startsWith("text/");
  const isPDF = selectedFile.type === "application/pdf";

  const [content, setContent] = React.useState(null);

  React.useEffect(() => {
    if (isText) {
      const reader = new FileReader();
      reader.onload = (e) => setContent(e.target.result);
      reader.readAsText(selectedFile);
    } else {
      setContent(null);
    }
  }, [selectedFile]);

  const fileURL = URL.createObjectURL(selectedFile);

  return (
    <div className="p-3 border rounded bg-light">
      <h5> Aperçue du fichier: {selectedFile.name}</h5>

      {isImage && (
        <img
          src={fileURL}
          alt="Preview"
          style={{ maxWidth: "100%", height: "auto" }}
        />
      )}

      {isPDF && (
        <embed
          src={fileURL}
          type="application/pdf"
          width="100%"
          height="500px"
          style={{ border: "1px solid #ccc", borderRadius: "4px" }}
        />
      )}

      {isText && <pre style={{ whiteSpace: "pre-wrap" }}>{content}</pre>}

      {!isImage && !isText && !isPDF && (
        <p>Preview not available for this file type.</p>
      )}
    </div>
  );
}

export default FilePreview;

