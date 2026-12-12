import type { CategoryId, ToolMeta } from './types';

/**
 * One pictorial glyph per tool, each unique, so a tool is recognisable before
 * its label is read. The glyph unit test locks coverage and uniqueness.
 */
export const TOOL_GLYPHS: Record<string, string> = {
  // Convert & Optimize
  'pdf-compress': '🗜️',
  'pdf-converter': '🔁',
  'pdf-merge': '🧩',
  'pdf-split': '🪓',
  'pdf-ocr': '🔎',
  'pdf-repair': '🩹',

  // Convert from PDF
  'pdf-to-word': '📑',
  'pdf-to-excel': '📊',
  'pdf-to-jpg': '🎞️',
  'pdf-to-ppt': '📽️',
  'pdf-to-markdown': '📝',

  // Convert to PDF
  'word-to-pdf': '📰',
  'excel-to-pdf': '🧮',
  'ppt-to-pdf': '🖥️',
  'jpg-to-pdf': '🖼️',
  'png-to-pdf': '🏞️',
  'webp-to-pdf': '🌐',
  'tiff-to-pdf': '🗂️',
  'heic-to-pdf': '📱',
  'epub-to-pdf': '📚',
  'mobi-to-pdf': '📖',
  'scan-to-pdf': '📷',

  // View & Edit
  'pdf-editor': '✍️',
  'pdf-reader': '👁️',
  'pdf-watermark': '💧',
  'pdf-metadata': '🏷️',

  // Sign & Security
  'pdf-sign': '🖋️',
  'pdf-flatten': '🧱',
  'pdf-unlock': '🔓',
  'pdf-protect': '🔒',

  // Print & Cards
  'pvc-card-maker': '🪪',
  'qr-code-generator': '🔳',
};

export const CATEGORY_GLYPHS: Record<CategoryId, string> = {
  'convert-optimize': '⚙️',
  'from-pdf': '📤',
  'to-pdf': '📥',
  'view-edit': '✏️',
  'sign-security': '🔏',
  'print-cards': '🎴',
};

export const SECTION_GLYPHS: Record<string, string> = {
  'convert-optimize': '⚙️',
  'from-pdf': '📤',
  'to-pdf': '📥',
  'view-edit': '✏️',
  'sign-security': '🔏',
  'print-cards': '🎴',
};

export function glyphFor(tool: ToolMeta): string {
  return TOOL_GLYPHS[tool.id] ?? CATEGORY_GLYPHS[tool.category] ?? '🧰';
}
