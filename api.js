import express from "express";
import multer from "multer";
import fs from "fs";
import cors from "cors";
import {
  generateOutput,
  generatePrompt,
  loadAndSplitTheDocs,
  saveToVectorStore,
  searchFromVectorStore,
} from "./rag.js";

const PORT = 3001;

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "data");
    },
    filename: (req, file, cb) => {
      const ext = file.originalname.split(".").pop();
      cb(null, "sample." + ext);
    },
  }),
});

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API 1: Upload file and save to vector store
app.post("/upload", upload.single("file"), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).send("No file uploaded.");

  try {
    const splits = await loadAndSplitTheDocs("./data/sample.pdf");
    await saveToVectorStore(splits);

    // Delete file after processing
    fs.unlink("data/sample.pdf", () => {});
    console.log("----------------");
    return res.json({
      message: "File uploaded and stored in vector database successfully.",
    });
  } catch (err) {
    console.error("Upload error:", err);
    return res.status(500).json({ error: "Failed to process file." });
  }
});

// API 2: Chat with uploaded file
app.post("/chat", async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).send("Question is required.");

  try {
    const searches = await searchFromVectorStore(question);
    console.log(searches);
    const prompt = await generatePrompt(searches, question);
    const result = await generateOutput(prompt);

    return res.json({
      message: "Chat response generated successfully.",
      data: {
        content: result.content,
      },
    });
  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({ error: "Failed to generate response." });
  }
});

app.listen(PORT, () => {
  console.log(`API is running on http://localhost:${PORT}`);
});
