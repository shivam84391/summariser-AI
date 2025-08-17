import { useState } from 'react';

export default function Prompt({ onGenerate, disabled }) {
  const [prompt, setPrompt] = useState('');

  const handleClick = () => {
    if (!prompt.trim()) return alert('Enter a prompt/instruction');
    onGenerate(prompt);
  };

  return (
    <div className="card">
      <h3>Enter Instruction / Prompt</h3>
      <textarea
        rows={4}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g., Summarize key points, action items..."
      />
      <button onClick={handleClick} disabled={disabled || !prompt.trim()}>
        Generate Summary
      </button>
    </div>
  );
}
