import { useState } from 'react';
import { api } from './api';
import FileUpload from './components/Fileupload';
import Prompt from './components/Prompt';
import SummaryEditor from './components/Summaryeditor';
import EmailSender from './components/Emailsender';

export default function App() {
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async (prompt) => {
    if (!transcript.trim()) {
      alert('Please upload or paste a transcript first.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.generateSummary(transcript, prompt);
      setSummary(res.data.summary || '');
    } catch (e) {
      console.error(e);
      alert('Failed to generate summary. Check backend logs.');
    } finally {
      setLoading(false);
    }
  };

  const send = async (emails, subject) => {
    try {
      await api.sendEmail(emails, summary, subject);
      alert('Summary sent!');
    } catch (e) {
      console.error(e);
      alert('Failed to send email. Verify SMTP creds on backend.');
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Meeting Summary Generator</h1>
        <p>Upload transcripts, generate summaries, and share via email.</p>
      </header>

      <div className="grid">
        <FileUpload onTranscript={setTranscript} />
        <Prompt onGenerate={generate} disabled={loading || !transcript} />

        {loading && (
          <div className="card">
            <span className="badge">Generating summary…</span>
          </div>
        )}

        {summary && (
          <>
            <SummaryEditor summary={summary} setSummary={setSummary} />
            <EmailSender onSend={send} disabled={!summary.trim()} />
          </>
        )}
      </div>

      <footer className="footer">
        Built with React + Vite · Backend: Express + LangChain (Groq/OpenAI)
      </footer>
    </div>
  );
}
