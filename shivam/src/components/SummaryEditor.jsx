export default function SummaryEditor({ summary, setSummary }) {
  return (
    <div className="card">
      <h2>Generated Summary (Editable)</h2>
      <textarea
        className="textarea"
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
      />
    </div>
  );
}
