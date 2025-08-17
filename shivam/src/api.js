import axios from 'axios';
axios.defaults.baseURL = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

export const api = {
uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  return axios.post('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}
,
  uploadText(text) {
    return axios.post('/api/upload-text', { text });
  },
  generateSummary(transcript, prompt) {
    return axios.post('/api/generate-summary', { transcript, prompt });
  },
  sendEmail(emails, summary, subject) {
    return axios.post('/api/send-email', { emails, summary, subject });
  }
};
