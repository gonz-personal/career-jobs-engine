export async function parseCV(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());

  // pdf-parse v1 runs a test file on import — use the internal entry point to avoid it
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require("pdf-parse/lib/pdf-parse.js");
  const result = await pdfParse(buffer);
  return result.text;
}
