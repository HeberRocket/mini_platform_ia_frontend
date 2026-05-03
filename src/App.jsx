import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";


function App() {
  const API_URL = "https://mini-platform-ia-backend.onrender.com/";
  
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const chatEndRef = useRef(null);

  // 💬 enviar mensaje
  const sendMessage = async () => {
    if (!message.trim() && !selectedFile) return;

    // 👤 mensaje usuario
    const userContent = selectedFile
      ? `📎 Archivo enviado: ${selectedFile.name}`
      : message;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userContent }
    ]);

    setMessage("");
    setSelectedFile(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response }
      ]);

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // 📄 subir archivo
  const handleUpload = async (file) => {
    if (!file) return;

    setSelectedFile(file);
    setIsLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/api/documents/upload`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      // mostrar archivo enviado
      setMessages((prev) => [
        ...prev,
        { role: "user", content: `📎 Archivo enviado: ${file.name}` },
        { role: "assistant", content: data.summary }
      ]);

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setSelectedFile(null);
    }
  };

  // ⌨️ enter
  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  // scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>HeberIA</h2>

      <div style={styles.chatBox}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.message,
              ...(msg.role === "user" ? styles.user : styles.bot)
            }}
          >
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        ))}

        {/* 🤖 LOADER IA */}
        {isLoading && (
          <div style={{ ...styles.message, ...styles.bot }}>
            ⏳ La IA está escribiendo...
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* 🔥 INPUT */}
      <div style={styles.inputArea}>

        {/* 📎 CLIP */}
        <label style={styles.clipButton}>
          📎
          <input
            type="file"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files[0];
              setSelectedFile(file);
            }}
          />
        </label>

        {/* 📄 PREVIEW ARCHIVO */}
        {selectedFile && (
          <div style={styles.filePreview}>
            {selectedFile.name}
          </div>
        )}

        {/* 💬 INPUT */}
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe un mensaje..."
          style={styles.input}
        />

        {/* 🔘 ENVIAR */}
        <button style={styles.button} onClick={() => {
          if (selectedFile) {
            handleUpload(selectedFile);
          } else {
            sendMessage();
          }
        }}>
          ➤
        </button>
      </div>

      <div style={styles.footer}>
         HeberIA © 2026 · Powered by DeepSeek
         
      </div>

    </div>
  );
}

const styles = {
  container: {
    width: "100%",
    maxWidth: "700px",
    margin: "0 auto",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    padding: "10px",
    fontFamily: "Arial"
  },
  title: {
    textAlign: "center"
  },
  chatBox: {
    flex: 1,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  message: {
    padding: "10px",
    borderRadius: "12px",
    maxWidth: "85%"
  },
  user: {
    alignSelf: "flex-end",
    background: "#007bff",
    color: "#fff"
  },
  bot: {
    alignSelf: "flex-start",
    background: "#d4edda",
    color: "#000"
  },
  inputArea: {
    display: "flex",
    gap: "8px",
    alignItems: "center"
  },
  input: {
    flex: 1,
    padding: "10px",
    borderRadius: "20px",
    border: "1px solid #ccc",
    minWidth: 0
  },
  button: {
    borderRadius: "50%",
    background: "#007bff",
    color: "#fff",
    border: "none",
    padding: "8px 12px"
  },
  clipButton: {
    fontSize: "18px",
    cursor: "pointer"
  },
  filePreview: {
    background: "#eee",
    padding: "5px 10px",
    borderRadius: "10px",
    fontSize: "12px"
  }
};

export default App;