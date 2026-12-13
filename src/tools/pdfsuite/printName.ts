/**
 * A file name for the print view, built from a title.
 *
 * The old rule stripped everything after the last dot, which is meant to drop a
 * file extension but on a headline cuts it at the first full stop: "U.S. markets
 * close" became "U". Real document extensions are now the only thing stripped,
 * and a long headline is cut on a word boundary instead of mid-word.
 */

const DOCUMENT_EXTENSION = /\.(pdf|docx?|xlsx?|pptx?|csv|tsv|txt|md|markdown|rtf|odt|ods|odp|html?|xhtml|epub|mobi|azw3?|png|jpe?g|webp|gif|svg|bmp|tiff?|json|xml|zip|tex)$/i;

/** Long enough for a real headline, short enough for every file system we write to. */
export const MAX_PRINT_NAME = 90;

export function printFileName(title: string): string {
  const cleaned = (title ?? '')
    .replace(DOCUMENT_EXTENSION, '')
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.\s]+$/, '');
  if (cleaned.length <= MAX_PRINT_NAME) return cleaned || 'document';
  const cut = cleaned.slice(0, MAX_PRINT_NAME);
  const space = cut.lastIndexOf(' ');
  const name = (space > MAX_PRINT_NAME * 0.6 ? cut.slice(0, space) : cut).trim();
  return name || 'document';
}
