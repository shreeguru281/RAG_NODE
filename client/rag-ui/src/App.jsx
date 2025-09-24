import { useState } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  // Upload file to backend
  const handleUpload = async () => {
    if (!file) return alert("Please select a PDF file.");
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("http://localhost:3001/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(res.data.message);
    } catch (err) {
      console.error(err);
      alert("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // Ask question to backend
  const handleAsk = async () => {
    if (!question) return;
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:3001/chat", { question });
      setAnswer(res.data.data.content);
    } catch (err) {
      console.error(err);
      alert("Error fetching answer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">📄 PDF Chat with RAG (Ollama)</h1>

      {/* Upload Section */}
      <div className="bg-white shadow-md p-6 rounded-xl mb-6 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">Upload PDF</h2>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
          className="mb-4"
        />
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {/* Chat Section */}
      <div className="bg-white shadow-md p-6 rounded-xl w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">Ask a Question</h2>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something about your PDF..."
          className="w-full p-2 border rounded-lg mb-4"
          rows="3"
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
        >
          {loading ? "Thinking..." : "Ask"}
        </button>

        {answer && (
          <div className="mt-4 p-4 bg-gray-50 border rounded-lg">
            <h3 className="font-semibold mb-2">Answer:</h3>
            <p>{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
