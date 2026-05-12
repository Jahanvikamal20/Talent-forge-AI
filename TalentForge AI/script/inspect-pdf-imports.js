import path from 'path';
import fs from 'fs';

console.log('cwd', process.cwd());
console.log('pdf-parse import:');
try {
  const pdfParseModule = await import('pdf-parse');
  console.log('  module keys', Object.keys(pdfParseModule));
  console.log('  default type', typeof pdfParseModule.default);
  console.log('  module type', typeof pdfParseModule);
  console.log('  default is function?', typeof pdfParseModule.default === 'function');
} catch (e) {
  console.error('  import failed', e.message);
}

console.log('pdfjs-dist import:');
try {
  const pdfjsModule = await import('pdfjs-dist/legacy/build/pdf.mjs');
  console.log('  module keys', Object.keys(pdfjsModule).slice(0, 20));
  console.log('  default type', typeof pdfjsModule.default);
  console.log('  getDocument type', typeof pdfjsModule.getDocument);
} catch (e) {
  console.error('  import failed', e.message);
}
