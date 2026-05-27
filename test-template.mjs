import AdmZip from 'adm-zip';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatePath = path.join(__dirname, 'templates', 'memo-template.docx');
const templateBuffer = fs.readFileSync(templatePath);
const zip = new AdmZip(templateBuffer);
const documentXmlEntry = zip.getEntry('word/document.xml');
if (!documentXmlEntry) {
  throw new Error('document.xml not found');
}
let documentXml = documentXmlEntry.getData().toString('utf8');

// Check placeholders
const placeholders = ['{{date}}', '{{recipientPosition}}', '{{recipientFIO}}', '{{recipientName}}', '{{body}}', '{{senderPosition}}', '{{senderFIO}}'];
placeholders.forEach(p => {
  if (documentXml.includes(p)) {
    console.log('Found: ' + p);
  } else {
    console.log('NOT FOUND: ' + p);
  }
});

// Replace and create new doc
documentXml = documentXml.replace(/\{\{date\}\}/g, '20.05.2026');
documentXml = documentXml.replace(/\{\{recipientPosition\}\}/g, 'Директору института');
documentXml = documentXml.replace(/\{\{recipientFIO\}\}/g, 'Иванову И.И.');
documentXml = documentXml.replace(/\{\{recipientName\}\}/g, 'Иван Иванович');
documentXml = documentXml.replace(/\{\{body\}\}/g, 'Текст служебной записки');
documentXml = documentXml.replace(/\{\{senderPosition\}\}/g, 'Преподаватель');
documentXml = documentXml.replace(/\{\{senderFIO\}\}/g, 'Петров П.П.');

zip.updateFile('word/document.xml', Buffer.from(documentXml, 'utf8'));
fs.writeFileSync('/tmp/test-memo.docx', zip.toBuffer());
console.log('Created /tmp/test-memo.docx');
