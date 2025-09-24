import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OllamaEmbeddings, ChatOllama } from "@langchain/ollama";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { PromptTemplate } from "@langchain/core/prompts";

// Global vector store (shared between APIs)
const embeddings = new OllamaEmbeddings();
export const vectorStore = new MemoryVectorStore(embeddings);

export const loadAndSplitTheDocs = async (file_path) => {
  const loader = new PDFLoader(file_path);
  const docs = await loader.load();

  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 0,
  });

  const allSplits = await textSplitter.splitDocuments(docs);
  return allSplits;
};

export const saveToVectorStore = async (splits) => {
  await vectorStore.addDocuments(splits);
  console.log(vectorStore.memoryVectors);
};

export const searchFromVectorStore = async (question) => {
  return await vectorStore.similaritySearch(question, 10); // top 10 docs
};

export const generatePrompt = async (searches, question) => {
  let context = searches.map((s) => s.pageContent).join("\n\n");

  const prompt = PromptTemplate.fromTemplate(`
Answer the question based only on the following context:

{context}

---

Answer the question based on the above context: {question}
`);

  return await prompt.format({
    context: context,
    question: question,
  });
};

export const generateOutput = async (prompt) => {
  const ollamaLlm = new ChatOllama({
    baseUrl: "http://localhost:11434",
    model: "llama2",
  });

  return await ollamaLlm.invoke(prompt);
};
