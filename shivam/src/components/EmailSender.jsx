import { useState } from 'react';

export default function EmailSender({ onSend, disabled }) {
  const [emails, setEmails] = useState('');
  const [subject, setSubject] = useState('Meeting Summary');

  return (
    <div className="card">
      <h2>Share via Email</h2>
      <input
        className="input"
        placeholder="Recipient emails (comma-separated)"
        value={emails}
        onChange={(e) => setEmails(e.target.value)}
      />
      <div style={{ height: 10 }} />
      <input
        className="input"
        placeholder="Subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
        <button
          className="button secondary"
          disabled={disabled || !emails.trim()}
          onClick={() => onSend(emails, subject)}
        >
          Send Email
        </button>
      </div>
      <p className="badge">We will email the current edited summary.</p>
    </div>
  );
}
