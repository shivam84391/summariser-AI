import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import chardet from "chardet";

// ✅ Correct LangChain imports
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatGroq } from "@langchain/groq";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// File Upload (Multer)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// ========== LangChain Setup ==========

// Groq Model
const model = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "llama3-8b-8192"
});

// Output Parser
const parser = new StringOutputParser();

// ========== Routes ==========

// AI Chat (optional general chat)
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    const prompt = PromptTemplate.fromTemplate("You are an AI assistant. User input: {input}");
    const chain = RunnableSequence.from([prompt, model, parser]);
    const response = await chain.invoke({ input: message });
    res.json({ reply: response });
  } catch (error) {
    console.error("Chat API Error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// 📌 Generate Summary Endpoint
app.post("/api/generate-summary", async (req, res) => {
  try {
    const { transcript, prompt } = req.body;

    if (!transcript || !prompt) {
      return res.status(400).json({ error: "Transcript and prompt are required" });
    }

    const summaryPrompt = PromptTemplate.fromTemplate(
      "Summarize the following meeting transcript according to the instruction:\n\nInstruction: {instruction}\n\nTranscript:\n{transcript}"
    );

    const chain = RunnableSequence.from([summaryPrompt, model, parser]);

    const summary = await chain.invoke({
      instruction: prompt,
      transcript,
    });

    res.json({ summary });
  } catch (error) {
  console.error("Summary API Error:", error.response?.data || error.message || error);
  res.status(500).json({ error: "Failed to generate summary" });
}
});

// File Upload Endpoint

app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const filePath = path.resolve(req.file.path);
  const buffer = fs.readFileSync(filePath);

  // Detect encoding (UTF-8 / UTF-16 / ASCII etc.)
  const encoding = chardet.detect(buffer) || "utf8";
  console.log("Detected encoding:", encoding);

  const content = buffer.toString(encoding === "UTF-16LE" ? "utf16le" : "utf8");
  console.log("Buffer length:", buffer.length);
console.log("Raw buffer:", buffer);


  res.json({
    message: "File uploaded successfully",
    file: req.file,
    transcript: content
  });
});

// Email Send Endpoint
app.post("/api/send-email", async (req, res) => {
  try {
    const { emails, subject, summary } = req.body;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_PORT == 465, // true for 465, false for 587
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: emails,
      subject,
      text: summary,
    });

    res.json({ success: true, message: "Email sent successfully" });
  } catch (error) {
    console.error("Email API Error:", error);
    res.status(500).json({ error: "Failed to send email" });
  }
});

// Server Start
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
