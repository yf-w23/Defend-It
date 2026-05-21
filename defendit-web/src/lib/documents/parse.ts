import { PDFParse } from "pdf-parse";

const MAX_CHARS = 150_000;

export function normalizeDocumentFileType(
  filename: string,
  mimeType?: string,
): "pdf" | "txt" | "md" | "docx" {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (ext === "pdf" || mimeType?.includes("pdf")) return "pdf";
  if (ext === "md" || mimeType?.includes("markdown")) return "md";
  if (ext === "docx") return "docx";
  return "txt";
}

export async function extractTextFromFile(
  buffer: Buffer,
  fileType: string,
  filename: string,
): Promise<{ text: string; pageCount: number | null }> {
  const ext = filename.split(".").pop()?.toLowerCase() ?? fileType;

  if (ext === "pdf" || fileType.includes("pdf")) {
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();
    return {
      text: result.text.slice(0, MAX_CHARS),
      pageCount: result.total ?? null,
    };
  }

  const text = buffer.toString("utf8").slice(0, MAX_CHARS);
  return { text, pageCount: null };
}

export function chunkText(text: string, chunkSize = 1800, overlap = 200) {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + chunkSize));
    i += chunkSize - overlap;
  }
  return chunks.filter((c) => c.trim().length > 0);
}

export function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
