import fs from "fs";
import path from "path";
import AdmZip from "adm-zip";

export interface MemoFIO {
  short: string;
  full: string;
}

export interface MemoData {
  memoNumber?: string;
  recipientPosition: string;
  recipientFIO: string;
  recipientName: string;
  senderFIO: MemoFIO;
  senderPosition: string;
  body: string;
  phone?: string;
}

/**
 * Generate a memo DOCX by replacing placeholders in the template.
 * This preserves the exact formatting from the user's Word template.
 */
export async function generateMemoDocx(data: MemoData): Promise<Buffer> {
  // Path to template
  const templatePath = path.join(
    process.cwd(),
    "templates",
    "memo-template.docx"
  );

  // Read the template file
  const templateBuffer = fs.readFileSync(templatePath);

  // DOCX is a ZIP archive, extract and modify document.xml
  const zip = new AdmZip(templateBuffer);

  // Get document.xml content
  const documentXmlEntry = zip.getEntry("word/document.xml");
  if (!documentXmlEntry) {
    throw new Error("document.xml not found in template");
  }

  let documentXml = documentXmlEntry.getData().toString("utf8");

  // Replace placeholders with actual values
  const date = new Date().toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // Simple string replacement for all placeholders
  documentXml = documentXml.replace(/\{\{memoNumber\}\}/g, data.memoNumber || "");
  documentXml = documentXml.replace(/\{\{date\}\}/g, date);
  documentXml = documentXml.replace(/\{\{recipientPosition\}\}/g, data.recipientPosition);
  documentXml = documentXml.replace(/\{\{recipientFIO\}\}/g, data.recipientFIO);
  documentXml = documentXml.replace(/\{\{recipientName\}\}/g, data.recipientName);
  documentXml = documentXml.replace(/\{\{body\}\}/g, data.body);
  documentXml = documentXml.replace(/\{\{senderPosition\}\}/g, data.senderPosition);
  documentXml = documentXml.replace(/\{\{senderFIO\}\}/g, data.senderFIO.short);

  // Update the document.xml in the ZIP
  zip.updateFile("word/document.xml", Buffer.from(documentXml, "utf8"));

  // Return the modified DOCX as buffer
  return zip.toBuffer();
}
