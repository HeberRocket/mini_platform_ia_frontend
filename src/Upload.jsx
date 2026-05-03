import { useState } from "react";
import ReactMarkdown from "react-markdown";

function Upload() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return alert("Selecciona un archivo");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:3000/api/documents/upload", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      setSummary(data.summary);
    } catch (error) {
      console.error(error);
      alert("Error al subir archivo");
    }
  };

  return (
    <div>
      <h2>Subir archivo</h2>

      <input type="file" onChange={handleFileChange} />

      <button onClick={handleUpload}>
        Subir y resumir
      </button>

      {summary && (
        <div>
          <h3>Resumen:</h3>
          <ReactMarkdown>{summary}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}

export default Upload;