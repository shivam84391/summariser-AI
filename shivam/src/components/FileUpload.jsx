import { useState } from 'react';
import { api } from '../api';

export default function FileUpload({ onTranscript }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    console.log("Selected file:", e.target.files[0]);

  };

  const handleUpload = async () => {
    if (!file) return alert('Select a file first!');
    setLoading(true);
    try {
      const res = await api.uploadFile(file);
      const transcript = res.data.transcript || '';
      onTranscript(transcript);
    } catch (err) {
      console.error(err);
      alert('Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Upload Transcript</h3>
      <input type="file" accept=".txt" onChange={handleFileChange} />
      <button onClick={handleUpload} disabled={loading || !file}>
        {loading ? 'Uploading...' : 'Upload'}
      </button>
    </div>
  );
}
