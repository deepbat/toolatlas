import type { ToolMeta } from './types';

export interface ToolFeature { title: string; body: string }
export interface ToolFaq { q: string; a: string }
export interface ToolContent {
  tagline: string;
  /** A one-line warning shown directly above the tool. */
  notice?: string;
  bullets: string[];
  features: ToolFeature[];
  notes: ToolFeature[];
  faqs: ToolFaq[];
}

const CONTENT: Record<string, ToolContent> = {
  'pdf-compress': {
    tagline: "Make a PDF smaller without turning its text into pictures.",
    bullets: [
      "Pick a quality level or a target size in kilobytes.",
      "Text stays selectable and searchable at every level.",
      "A warning appears before any page would be turned into an image.",
    ],
    features: [
      { title: "Choose a level or a number", body: "Quality levels are quick and predictable. A target size works backwards from the number you need, which is what most upload forms ask for." },
      { title: "Text is never quietly rasterised", body: "Turning pages into pictures is the easy way to shrink a file and the fastest way to ruin one. The tool tells you when a level would do that instead of doing it silently." },
      { title: "Everything happens here", body: "The file is read, recompressed and saved in this browser tab. Nothing is uploaded and nothing waits in a queue." },
    ],
    notes: [
      { title: "Scans shrink most", body: "A photographed or scanned PDF is mostly images, so it has the most to lose. A born-digital PDF is mostly text and is already small." },
      { title: "Check the result", body: "Open the saved file and look at a dense page before you send it. Small text is the first thing to suffer." },
      { title: "Signatures", body: "Rewriting a PDF invalidates an existing digital signature." },
    ],
    faqs: [
      { q: "How small can a PDF get?", a: "It depends on what is inside. Scans often drop by 60-80% at the middle level; a text-only PDF may only drop a little because there is little to remove." },
      { q: "Will it stay searchable?", a: "Yes, as long as you keep text as text. The tool warns you before a setting would convert pages to images." },
    ],
  },
  'pdf-converter': {
    tagline: "One place to send a PDF out, or bring a document in.",
    bullets: [
      "Drop any file and see the conversions that fit it.",
      "PDF, Word, Excel, PowerPoint, images and ebooks.",
      "Each conversion opens its own tool with the file ready.",
    ],
    features: [
      { title: "Drop first, choose second", body: "You do not have to know which converter you need. Drop the file, the page reads its type and offers the conversions that make sense." },
      { title: "Out of a PDF", body: "Word for rewriting, Excel for tables, PowerPoint for slides, JPG for pictures and Markdown for notes." },
      { title: "Into a PDF", body: "Word, Excel, PowerPoint, JPG, PNG, WebP, TIFF, HEIC, EPUB and MOBI, all converted on this device." },
    ],
    notes: [
      { title: "One file at a time", body: "Each conversion has its own page, so options stay simple and nothing is guessed." },
      { title: "Nothing is uploaded", body: "Every converter on this site runs in the browser." },
      { title: "Some limits are honest", body: "Slide and ebook conversions carry text, not the original layout. The page for each converter says what it keeps." },
    ],
    faqs: [
      { q: "Which conversions keep the layout?", a: "Word and Excel to PDF keep layout closely. PDF to JPG is exact because it is a picture. PDF to Word, PowerPoint and Markdown rebuild the document, so expect small differences." },
      { q: "Can I convert several files at once?", a: "Not yet. Open the converter you need and convert files one at a time." },
    ],
  },
  'pdf-merge': {
    tagline: "Put several PDFs into one file, in the order you choose.",
    bullets: [
      "Combine up to 20 PDFs in one go.",
      "Drag the files into the order you want.",
      "Every page keeps its original size and quality.",
    ],
    features: [
      { title: "Order is yours to set", body: "Files are listed in the order they will appear. Drag them, or remove one and add it back where it belongs." },
      { title: "Pages are copied, not re-encoded", body: "Each page arrives exactly as it left its own document, so text, pictures and links keep their quality." },
      { title: "One download", body: "The merged file is written in the browser and saved straight to your downloads." },
    ],
    notes: [
      { title: "Passwords first", body: "A locked PDF cannot be merged until you unlock it. Use Unlock PDF, then merge." },
      { title: "Bookmarks and forms", body: "Links inside each file keep working. Form fields with the same name across files are merged into one field." },
      { title: "Check the order", body: "Open the finished file and glance at the page count before you send it." },
    ],
    faqs: [
      { q: "How many files can I merge?", a: "Up to 20 in one go, each up to 100 MB. Merge the result again for more." },
      { q: "Can I merge different page sizes?", a: "Yes. Each page keeps its own size, so an A4 contract and a letter-sized invoice sit side by side." },
    ],
  },
  'pdf-split': {
    tagline: "Break a PDF into single pages, chunks or the exact ranges you need.",
    bullets: [
      "Split every page, every N pages, or by ranges you type.",
      "Save one page or twenty as a new PDF.",
      "Nothing is re-encoded, so quality is untouched.",
    ],
    features: [
      { title: "Three ways to split", body: "Every page separately, fixed-size chunks, or a list of ranges such as 1-3, 7, 10-12." },
      { title: "One file or a ZIP", body: "Choose a single range and you get one PDF. Choose several and you get a ZIP with one file per range." },
      { title: "Pages keep their quality", body: "Splitting copies pages out of the original, so text and pictures are identical to the source." },
    ],
    notes: [
      { title: "Ranges count from 1", body: "Page 1 is the first page of the file, not page 0." },
      { title: "Extract, not delete", body: "To remove pages instead, use the PDF editor and delete them there." },
      { title: "Links and forms", body: "Links that point to pages outside the extracted range stop working." },
    ],
    faqs: [
      { q: "Can I split a password-protected PDF?", a: "Unlock it first with Unlock PDF, then split it." },
      { q: "Do I get one file per page?", a: "Choose \"every page\" and you get a ZIP with one PDF per page." },
    ],
  },
  'pdf-ocr': {
    tagline: "Give a scan a real text layer you can select and search.",
    bullets: [
      "Reads printed English text in scans and photos.",
      "The invisible layer sits exactly over the words.",
      "Runs on your device with no upload.",
    ],
    features: [
      { title: "Selectable, searchable, copyable", body: "OCR adds an invisible text layer over the picture, positioned over each word, so a reader can select text that looks like part of the image." },
      { title: "Built for scans and photos", body: "Phone photos of paper, flatbed scans and faxes all work. Pages with a text layer are left alone." },
      { title: "Runs in the tab", body: "Recognition happens in the browser. Long documents take a while, and the page tells you where it has got to." },
    ],
    notes: [
      { title: "Accuracy varies", body: "Clean, straight, well-lit pages read best. Handwriting, tables and unusual fonts are harder." },
      { title: "Check names and numbers", body: "Always re-read amounts, dates and reference numbers before you rely on them." },
      { title: "Original picture is kept", body: "OCR adds a layer; it does not replace the scan, so the page still looks exactly as it did." },
    ],
    faqs: [
      { q: "Which languages are recognised?", a: "English is bundled. Other languages need extra data that is not shipped with this app." },
      { q: "Why is my result empty?", a: "Very low contrast, rotated pages and handwriting often come back empty. Straighten the scan and try again." },
    ],
  },
  'pdf-repair': {
    tagline: "Rebuild a PDF that will not open.",
    bullets: [
      "Rebuilds the file structure from what is readable.",
      "Recovers pages, text and pictures where it can.",
      "Works on truncated or damaged downloads.",
    ],
    features: [
      { title: "Read what is there", body: "A broken PDF usually still contains most of its pages. Repair walks the file and rebuilds the cross-reference table around them." },
      { title: "Partial recovery is normal", body: "You may get every page back, or only some. The tool reports what it recovered so you know what is missing." },
      { title: "Then keep a copy", body: "Save the repaired file under a new name and keep the original until you are sure." },
    ],
    notes: [
      { title: "Not a password cracker", body: "A locked file is not damaged. Use Unlock PDF with the password you know." },
      { title: "Damaged storage", body: "If the file came off a failing disk or a bad download, download it again first; that fixes more files than any repair tool." },
      { title: "Check every page", body: "Open the result and page through it before you delete the original." },
    ],
    faqs: [
      { q: "Will I get all my pages back?", a: "Often, but not always. Recovery depends on how much of the file survived." },
      { q: "Can it repair a PDF that opens blank?", a: "Sometimes. A blank page usually means a damaged content stream, which is exactly what this rebuilds." },
    ],
  },
  'pdf-to-word': {
    tagline: "Turn a PDF into a Word document you can edit.",
    bullets: [
      "Keeps paragraphs, headings and reading order.",
      "Produces a .docx that opens in Word, Pages or Google Docs.",
      "Runs entirely in your browser.",
    ],
    features: [
      { title: "Real paragraphs, not loose lines", body: "Lines are joined into paragraphs using spacing and sentence endings, so the result reads like a document rather than a pile of text boxes." },
      { title: "Headings from the page itself", body: "Font sizes decide what becomes a heading, so the structure usually survives the trip." },
      { title: "Editable from the first word", body: "The .docx is written here, with no conversion service in between." },
    ],
    notes: [
      { title: "Scans need OCR first", body: "If you cannot select text in the PDF, there is nothing to convert. Run OCR PDF, then convert that result." },
      { title: "Pictures are not carried over", body: "This conversion carries text. For a page-for-page copy that includes pictures, use PDF to JPG." },
      { title: "Two-column pages", body: "Columns can interleave. Check the reading order on anything laid out in columns." },
    ],
    faqs: [
      { q: "Will the fonts match?", a: "Word substitutes its own fonts for the PDF\u2019s. Sizes and weights are kept, so the document still reads the same." },
      { q: "Can I edit tables?", a: "Tables come through as text in order. For real spreadsheet cells, use PDF to Excel." },
    ],
  },
  'pdf-to-excel': {
    tagline: "Turn the tables in a PDF into a real spreadsheet.",
    bullets: [
      "Finds columns from where the text sits on the page.",
      "Produces an .xlsx with one row per line.",
      "Each page is labelled so you can find it again.",
    ],
    features: [
      { title: "Columns from position", body: "The tool measures the gaps between pieces of text. Wide gaps become new columns, so a ruled table lands in the right cells." },
      { title: "Rows you can sort and sum", body: "Once it is a spreadsheet you can filter, sort and total it. Numbers arrive as text, so set the column format in Excel." },
      { title: "A preview before you save", body: "You see the first rows before downloading, so a bad conversion is obvious straight away." },
    ],
    notes: [
      { title: "Scans need OCR first", body: "A photographed statement has no text to read. Run OCR PDF, then convert." },
      { title: "Merged cells", body: "A cell spanning several columns becomes one value in the leftmost column." },
      { title: "Check the numbers", body: "Position-based columns are good, not perfect. Reconcile totals before you rely on them." },
    ],
    faqs: [
      { q: "Does it keep the table borders?", a: "No. Borders are drawing instructions, not data. The values and their positions are what is carried over." },
      { q: "Can I get one sheet per page?", a: "The workbook has one sheet with every page labelled in a heading row, so nothing is lost." },
    ],
  },
  'pdf-to-jpg': {
    tagline: "Save every page as a picture, at the size you choose.",
    bullets: [
      "JPG or PNG, at the resolution you pick.",
      "One image per page, delivered in a ZIP.",
      "Pages look exactly as they do on screen.",
    ],
    features: [
      { title: "Resolution you control", body: "72 DPI for the web, 150 for slides, 300 for print. The higher the number, the larger the file." },
      { title: "JPG or PNG", body: "JPG keeps photos small. PNG keeps sharp edges and is better for screenshots and text." },
      { title: "One ZIP, in order", body: "Every page is named after the file and its page number, so the order is obvious when you unpack it." },
    ],
    notes: [
      { title: "Text becomes a picture", body: "The images cannot be searched or selected. Keep the PDF if you still need the text." },
      { title: "Page range", body: "Choose a range to export only the pages you need." },
      { title: "Big files", body: "A 300 DPI export of a long document is heavy. Export the pages you need rather than all of them." },
    ],
    faqs: [
      { q: "What resolution should I use?", a: "150 DPI for a screen or a slide, 300 DPI for anything that will be printed." },
      { q: "Can I export only one page?", a: "Yes. Enter that page number as the range." },
    ],
  },
  'pdf-to-ppt': {
    tagline: "Turn each page of a PDF into a slide.",
    bullets: [
      "One slide per page, in a 16:9 deck.",
      "Pages are drawn at up to 225 DPI, so text stays sharp.",
      "Opens in PowerPoint, Keynote and Google Slides.",
    ],
    features: [
      { title: "A deck that looks like the PDF", body: "Each page is drawn as a picture and placed full-bleed on its slide, so nothing shifts, reflows or changes font." },
      { title: "Pick the quality", body: "Screen, standard or high. Higher settings keep small print readable and make the file larger." },
      { title: "Made here", body: "The .pptx is assembled in the browser. Nothing is uploaded and nothing is queued." },
    ],
    notes: [
      { title: "Pictures, not text", body: "Slide text is part of the image, so it is not editable in PowerPoint. That is what keeps the layout exact." },
      { title: "For an editable deck", body: "PDF to Word gives you text you can rewrite." },
      { title: "Deck size", body: "A long PDF becomes a long deck. Split it first if you only need a section." },
    ],
    faqs: [
      { q: "Can I edit the text in the slides?", a: "No. The slide is a picture of the page. Edit the PDF first, then convert again." },
      { q: "What slide size is used?", a: "16:9 widescreen, the PowerPoint default." },
    ],
  },
  'pdf-to-markdown': {
    tagline: "Turn a PDF into clean Markdown for notes and docs.",
    bullets: [
      "Headings, paragraphs, bullets and page markers.",
      "Copies straight into Notion, Obsidian or a repo.",
      "Preview before you download.",
    ],
    features: [
      { title: "Structure from the page", body: "Font sizes become headings, bullet glyphs become list items, and paragraph breaks follow the page." },
      { title: "Page markers you can find", body: "Each page after the first carries an HTML comment, so you can trace a paragraph back to its page." },
      { title: "Copy or download", body: "Take the text as a .md file or copy it straight into whatever you are writing in." },
    ],
    notes: [
      { title: "Scans need OCR first", body: "No text layer means nothing to convert. Run OCR PDF, then convert that." },
      { title: "Tables are flattened", body: "Table rows come through as lines of text, not pipe tables." },
      { title: "Check the order", body: "Two-column pages can read across instead of down." },
    ],
    faqs: [
      { q: "Does it keep bold and italics?", a: "No. Markdown here carries structure, not character formatting." },
      { q: "Which Markdown dialect?", a: "Plain CommonMark: # headings, - bullets, blank lines between paragraphs." },
    ],
  },
  'word-to-pdf': {
    tagline: "A .docx that looks the same everywhere.",
    bullets: [
      "Keeps fonts, tables, lists and images.",
      "Real selectable text, including Hindi and Punjabi.",
      "Built with a vector PDF engine in the browser.",
    ],
    features: [
      { title: "Laid out from the document itself", body: "The .docx is read and laid out page by page, with its own styles, tables and pictures, rather than printed by the browser." },
      { title: "Text you can select", body: "The output is a vector PDF with embedded fonts, so text stays selectable and copies letter for letter, including Indic scripts." },
      { title: "Two kinds of PDF", body: "Choose the vector PDF for real text, or the print view if you need the browser\u2019s own rendering." },
    ],
    notes: [
      { title: "Complex layouts can shift", body: "Text boxes, charts and some floating shapes may not survive. Page breaks stored in the file are honoured." },
      { title: "Fonts are bundled", body: "Fonts are embedded, so the PDF looks the same on a machine that has none of them installed." },
      { title: "Old .doc files", body: "Only .docx is supported. Save as .docx in Word first." },
    ],
    faqs: [
      { q: "Is the text selectable?", a: "Yes in the vector PDF, including Hindi and Punjabi. The print view also produces selectable text." },
      { q: "Can I convert several documents?", a: "One at a time. Each conversion is independent." },
    ],
  },
  'excel-to-pdf': {
    tagline: "Every sheet, print area and column width, kept.",
    bullets: [
      "Honours print areas and page setup from the workbook.",
      "Keeps header and footer rows and simple formulas\u2019 results.",
      "One page per sheet, sized to the content.",
    ],
    features: [
      { title: "Print areas are respected", body: "If the workbook defines a print area, that is what prints, not the whole sheet." },
      { title: "Column widths and merges", body: "Widths, merged cells and wrapped text are read from the file, so the sheet looks like the sheet." },
      { title: "Formulas already calculated", body: "The workbook\u2019s stored results are used. There is no recalculation, so what you saw in Excel is what you get." },
    ],
    notes: [
      { title: "Wide sheets", body: "A sheet wider than A4 is scaled to fit. Split very wide sheets in Excel first if the text gets small." },
      { title: "Charts and images", body: "Charts are not carried over. Cell content is." },
      { title: "Hidden rows", body: "Hidden rows are skipped, as they would be in a print." },
    ],
    faqs: [
      { q: "Do formulas recalculate?", a: "No. The stored results are used, which is what the spreadsheet last showed." },
      { q: "Can I choose the paper size?", a: "The workbook\u2019s own page setup is used." },
    ],
  },
  'ppt-to-pdf': {
    tagline: "A deck you can print and share.",
    bullets: [
      "Reads .pptx straight from PowerPoint.",
      "Keeps slide titles and bullet text in order.",
      "Nothing is uploaded.",
    ],
    features: [
      { title: "Text in reading order", body: "Each slide becomes a page with its title and bullets, in the order the deck runs." },
      { title: "A page per slide", body: "One slide, one page, so printing and sharing behave predictably." },
      { title: "Works offline", body: "The .pptx is unpacked and read in the browser." },
    ],
    notes: [
      { title: "Text only", body: "Shapes, images, charts and the slide design are not carried over. For a page-for-page copy, use PowerPoint\u2019s own Export to PDF." },
      { title: "Speaker notes", body: "Notes are not included." },
      { title: "Check before sending", body: "If the deck depends on its design, export from PowerPoint instead." },
    ],
    faqs: [
      { q: "Why does my deck look plain?", a: "This converter carries the words, not the design. It is meant for reading and printing text." },
      { q: "Does it support .ppt?", a: "Only .pptx. Save older decks as .pptx first." },
    ],
  },
  'jpg-to-pdf': {
    tagline: "Photos into a clean, correctly sized PDF.",
    bullets: [
      "Add as many photos as you like.",
      "A4, US Letter, or a page the size of each photo.",
      "Nothing is uploaded.",
    ],
    features: [
      { title: "Sized for printing", body: "Photos are fitted to the page with their proportions intact, so nothing is stretched or cropped." },
      { title: "Landscape pages turn themselves", body: "A wide photo gets a landscape page, so it fills the sheet instead of sitting in a strip." },
      { title: "Margin or edge to edge", body: "Set a margin in millimetres for a tidy border, or keep zero for a full-bleed look." },
    ],
    notes: [
      { title: "Quality", body: "Photos are re-encoded once at full pixel size, so a phone photo still prints sharp." },
      { title: "Order", body: "Files are added in the order you pick them. Remove and re-add to change it." },
      { title: "HEIC photos", body: "iPhone photos in HEIC go through HEIC to PDF instead." },
    ],
    faqs: [
      { q: "Can I put several photos in one PDF?", a: "Yes, each photo becomes its own page." },
      { q: "Will it keep the original quality?", a: "The image is embedded at its own pixel size, so the PDF is as sharp as the photo." },
    ],
  },
  'png-to-pdf': {
    tagline: "Screenshots and graphics into a PDF.",
    bullets: [
      "Transparent areas print white, not black.",
      "One page per image, in the order you add them.",
      "Runs in the browser.",
    ],
    features: [
      { title: "Transparency handled", body: "PNG transparency is flattened onto white, so the page prints the way the PNG looks on screen." },
      { title: "Pixel-exact pages", body: "Choose \"match each image\" and the page is exactly the size of the picture, with no scaling at all." },
      { title: "Any number of images", body: "Add screenshots one by one or all at once." },
    ],
    notes: [
      { title: "Very large images", body: "A huge PNG produces a huge PDF page. Use A4 to keep it printable." },
      { title: "Text in a screenshot", body: "It stays a picture and cannot be selected." },
      { title: "Colour", body: "Colours are kept as they are, without conversion." },
    ],
    faqs: [
      { q: "Will the transparency turn black?", a: "No. It is flattened onto white first." },
      { q: "Can I mix PNGs and JPGs?", a: "Yes, use the same tool: it accepts both." },
    ],
  },
  'webp-to-pdf': {
    tagline: "WebP images from the web, as a printable PDF.",
    bullets: [
      "Reads .webp saved from any browser.",
      "Keeps the image at full pixel size.",
      "No upload, no queue.",
    ],
    features: [
      { title: "From the web to paper", body: "WebP is what most sites serve now. This turns a saved WebP into a page you can print or attach." },
      { title: "Full resolution", body: "The image is embedded at its own size, not resized down." },
      { title: "Several at once", body: "Add a folder of WebP images and get one PDF in order." },
    ],
    notes: [
      { title: "Animated WebP", body: "Only the first frame is used." },
      { title: "Quality", body: "The image is re-encoded once at full size, so it stays sharp." },
      { title: "Page size", body: "Use A4 for printing, or match each image for an exact fit." },
    ],
    faqs: [
      { q: "Why is my WebP blank?", a: "Some WebP files use a variant this browser cannot decode. Re-save them as PNG and use PNG to PDF." },
      { q: "Does it support animation?", a: "The first frame is used, so the page is a still picture." },
    ],
  },
  'tiff-to-pdf': {
    tagline: "Scans saved as .tif or .tiff, into a PDF.",
    bullets: [
      "Reads uncompressed, LZW and PackBits TIFF.",
      "Grey, RGB and RGBA, 8 bits per channel.",
      "Multi-page TIFF becomes a multi-page PDF.",
    ],
    features: [
      { title: "Scanner output", body: "Most scanners and fax tools save TIFF. This reads the common variants directly, without a converter in the middle." },
      { title: "Decoded here", body: "The TIFF is unpacked in the browser by a small decoder built into this page." },
      { title: "Page per page", body: "Each TIFF page becomes a PDF page in the same order." },
    ],
    notes: [
      { title: "Tiled TIFF", body: "Tiled files are not supported yet. Re-save as a plain strip TIFF." },
      { title: "Palette TIFF", body: "Indexed-colour TIFF is not supported. Save as RGB or greyscale." },
      { title: "Very large scans", body: "A 600 DPI A3 scan is heavy. Compress the PDF afterwards if you need to email it." },
    ],
    faqs: [
      { q: "Which TIFF variants work?", a: "Baseline TIFF, 8-bit grey or RGB, strips, uncompressed, LZW or PackBits." },
      { q: "Can I combine several TIFFs?", a: "Yes, each becomes its own page." },
    ],
  },
  'heic-to-pdf': {
    tagline: "iPhone photos into a PDF.",
    bullets: [
      "Reads .heic and .heif when your browser can.",
      "Keeps full resolution.",
      "Nothing is uploaded.",
    ],
    features: [
      { title: "Built for iPhone photos", body: "HEIC is what an iPhone saves by default. This turns those photos into pages you can print or attach." },
      { title: "Decoded by your browser", body: "Safari on iPhone, iPad and macOS decodes HEIC natively, so the conversion stays entirely on the device." },
      { title: "Several at once", body: "Add a batch of photos and get one PDF in order." },
    ],
    notes: [
      { title: "Chrome and Edge", body: "Desktop Chrome and Edge usually cannot decode HEIC. If the tool reports it cannot read the file, share the photo as JPG from the iPhone first." },
      { title: "Live Photos", body: "The still image is used; the video part is ignored." },
      { title: "Page size", body: "A4 for printing, or match each image for an exact fit." },
    ],
    faqs: [
      { q: "Why does it say it cannot read my photo?", a: "Your browser has no HEIC decoder. On iPhone use Safari, or export the photo as JPG and use JPG to PDF." },
      { q: "Does it keep the location data?", a: "No. The image is redrawn onto a canvas, which drops EXIF, including GPS." },
    ],
  },
  'epub-to-pdf': {
    tagline: "An ebook as a PDF you can print and keep.",
    bullets: [
      "Follows the book\u2019s own chapter order.",
      "Clean A4 pages with real selectable text.",
      "EPUB 2 and EPUB 3.",
    ],
    features: [
      { title: "Chapters in order", body: "The book\u2019s spine decides the order, so chapters arrive the way the author arranged them." },
      { title: "Reflowed for paper", body: "Text is set on A4 with generous margins and real headings, which reads better on paper than a fixed-size ebook page." },
      { title: "Made here", body: "The .epub is unpacked in the browser and the PDF is written in the browser." },
    ],
    notes: [
      { title: "Pictures are dropped", body: "Illustrations are not carried over, though their alt text is kept as a note." },
      { title: "DRM", body: "Books with DRM cannot be opened by any tool, this one included." },
      { title: "Long books", body: "A novel takes a few seconds. Very large books may need a moment." },
    ],
    faqs: [
      { q: "Does it keep the cover?", a: "No. The title becomes the first heading." },
      { q: "Can I convert a Kindle book?", a: "If it is DRM-free MOBI, use MOBI to PDF." },
    ],
  },
  'mobi-to-pdf': {
    tagline: "A Kindle file as a printable PDF.",
    bullets: [
      "Reads uncompressed and PalmDOC MOBI.",
      "Clean A4 pages with selectable text.",
      "Runs in the browser.",
    ],
    features: [
      { title: "PalmDOC unpacked here", body: "The compression Kindle uses is decoded in the page, so the book never leaves your device." },
      { title: "Reflowed for paper", body: "Chapters and paragraphs become a normal A4 document." },
      { title: "No queue", body: "Conversion starts the moment you drop the file." },
    ],
    notes: [
      { title: "HUFF/CDIC and KFX", body: "Some MOBI files use HUFF/CDIC compression, and newer Kindle files are KFX. Neither is supported; convert to EPUB in Calibre first." },
      { title: "DRM", body: "Protected books cannot be opened." },
      { title: "Pictures", body: "Images are not carried over." },
    ],
    faqs: [
      { q: "Why does my Kindle file fail?", a: "It is probably KFX or DRM-protected. Convert it to EPUB in Calibre, then use EPUB to PDF." },
      { q: "Is the text selectable?", a: "Yes, it is real text, not a picture." },
    ],
  },
  'scan-to-pdf': {
    tagline: "Use your phone as a scanner.",
    bullets: [
      "Photograph pages with the camera, one at a time.",
      "Each capture is trimmed to the page.",
      "Build the PDF and download it.",
    ],
    features: [
      { title: "Camera in the page", body: "The rear camera opens in the browser. No app, no upload, no account." },
      { title: "Trimmed to the paper", body: "Each capture is cropped to the bright page area, so the desk around it disappears." },
      { title: "One PDF from many pages", body: "Capture as many pages as you need, check the order, then build the file." },
    ],
    notes: [
      { title: "Light matters", body: "Daylight and a steady hand beat any processing. Avoid shadows across the page." },
      { title: "Straight, not skewed", body: "Shoot from directly above the page. The trim removes the background, not the perspective." },
      { title: "Photos work too", body: "Already took the pictures? Add them from your camera roll instead." },
    ],
    faqs: [
      { q: "Does it work on a phone?", a: "Yes, that is what it is for. The camera button uses the rear lens." },
      { q: "Can I fix the page order?", a: "Remove any page and add it again at the end, or add photos in the order you want." },
    ],
  },
  'pdf-editor': {
    tagline: "Fix the words, mark up the page, change the pages.",
    bullets: [
      "Change text that is already on the page, in its own font and size.",
      "Add text, pictures, highlights, shapes, notes and your signature.",
      "Rotate, reorder, duplicate, delete and extract pages.",
    ],
    features: [
      { title: "Edit the words already there", body: "Every block of text gets an outline. Double-click the one with the mistake, type the fix, click away. A plain fix keeps the paragraph\u2019s font and size." },
      { title: "Add to a page, or change the pages", body: "Add text boxes, pictures, highlights, underlines, drawings, shapes and comments, then reorder or delete pages in the page list." },
      { title: "Check what you restyled", body: "If you change a font or make a word bold and the PDF has no bold version of that font, the word can come out in another typeface." },
    ],
    notes: [
      { title: "Scans are pictures", body: "If you cannot select a word, the page is an image. Add text on top, or run OCR PDF first." },
      { title: "Text does not reflow", body: "Text on a PDF page does not push the rest down. To rewrite whole sections, use PDF to Word." },
      { title: "Signatures", body: "Editing a signed PDF invalidates its digital signature." },
    ],
    faqs: [
      { q: "Can I edit text and keep the same font?", a: "Yes for a plain fix. Restyling may substitute a font the PDF does not contain." },
      { q: "Can I fill in a form?", a: "Click a field and type if it is fillable. If it is not, add a text box over the blank." },
      { q: "Can I delete or reorder pages?", a: "Yes, from the page list." },
      { q: "Does it work on a phone?", a: "Yes, though a bigger screen makes text editing easier." },
    ],
  },
  'pdf-reader': {
    tagline: "Open and read a PDF without installing anything.",
    bullets: [
      "Page navigation, jump-to-page and zoom.",
      "Pages are drawn as you reach them, so big files open fast.",
      "Nothing is uploaded or stored.",
    ],
    features: [
      { title: "Fast on long documents", body: "Only the page you are looking at is drawn, so a 500-page report opens as quickly as a one-page letter." },
      { title: "Read at your size", body: "Zoom from 40% to 300%, or jump straight to a page number." },
      { title: "Private by default", body: "The file is opened in this tab. No copy is kept and nothing is sent anywhere." },
    ],
    notes: [
      { title: "Reading, not editing", body: "To change something, open the file in Edit PDF." },
      { title: "Very large files", body: "A 300 MB file will use a lot of memory. Split it first if your device struggles." },
      { title: "Text search", body: "Use your browser\u2019s find for text that is drawn on the current page." },
    ],
    faqs: [
      { q: "Does it remember where I was?", a: "No. Nothing about the file is stored." },
      { q: "Can I print from the reader?", a: "Use your browser\u2019s print command; the page prints as it looks." },
    ],
  },
  'pdf-watermark': {
    tagline: "Mark a draft, a copy or a confidential page.",
    bullets: [
      "Text or an image, on every page or the ones you pick.",
      "Set opacity, size, rotation and position.",
      "Baked into the page, not a layer you can switch off.",
    ],
    features: [
      { title: "Text or picture", body: "Type DRAFT, CONFIDENTIAL or a reference number, or place a logo across the page." },
      { title: "Placed where you want it", body: "Nine positions, any angle and any opacity, so the mark is legible without hiding the content." },
      { title: "Every page or a few", body: "Apply to all pages, or list the pages you want marked." },
    ],
    notes: [
      { title: "It becomes part of the page", body: "The mark is drawn into the content, so it cannot be removed with a layers panel." },
      { title: "Keep it readable", body: "A 15-25% opacity diagonal mark is usually enough to be seen without hurting the text." },
      { title: "Signatures", body: "Adding a watermark rewrites the file and invalidates a digital signature." },
    ],
    faqs: [
      { q: "Can I put a different mark on each page?", a: "Not yet. One mark is applied to the pages you choose." },
      { q: "Can I remove a watermark?", a: "Only if it was added as a separate layer by another tool. A baked-in mark cannot be removed." },
    ],
  },
  'pdf-metadata': {
    tagline: "See and change what the file says about itself.",
    bullets: [
      "Title, author, subject, keywords, creator and producer.",
      "Read the current values, then edit or clear them.",
      "Saved in the browser.",
    ],
    features: [
      { title: "What a reader shows", body: "These are the fields under File \u2192 Properties in any PDF reader, and the ones search engines and document systems read." },
      { title: "Clear, not just change", body: "Leave a field blank to remove it, which is often what you want before sharing a file." },
      { title: "Nothing else changes", body: "The pages are untouched. Only the document information is rewritten." },
    ],
    notes: [
      { title: "Signatures", body: "Rewriting the file invalidates an existing digital signature." },
      { title: "Hidden metadata", body: "This edits document information, not the XMP packets or the producer strings inside embedded fonts." },
      { title: "Before publishing", body: "Clearing the author is the quickest way to stop a PDF telling strangers who made it." },
    ],
    faqs: [
      { q: "Does it remove the software that made the PDF?", a: "You can clear the Creator and Producer fields, which is what most readers display." },
      { q: "Will it change the pages?", a: "No. Only the document properties are rewritten." },
    ],
  },
  'pdf-sign': {
    tagline: "Sign a document without printing it.",
    bullets: [
      "Type a signature or draw one with a finger or mouse.",
      "Add your name, the date and a note.",
      "Place it on the page, then download the signed file.",
    ],
    features: [
      { title: "A signature that looks like yours", body: "Draw it once and reuse it, or pick a typed style. It is placed as an image on the page, exactly where you put it." },
      { title: "Name, date and reason", body: "Add the pieces a signature block usually needs, next to the signature." },
      { title: "Lock it in", body: "Flatten the result so the signature cannot be dragged off the page by someone else." },
    ],
    notes: [
      { title: "Not a certificate", body: "This is a drawn signature, not a cryptographic one. For a certified signature you need a signing certificate." },
      { title: "Keep a copy", body: "Save the unsigned original as well, in case you need to sign again." },
      { title: "Date format", body: "Type the date the way you want it to read; it is drawn as text." },
    ],
    faqs: [
      { q: "Is this legally valid?", a: "A drawn signature is widely accepted for ordinary agreements, but rules vary. For anything regulated, check what your counterparty requires." },
      { q: "Can I sign several pages?", a: "Yes. Place the signature on each page you need to sign." },
    ],
  },
  'pdf-flatten': {
    tagline: "Make annotations, fields and signatures permanent.",
    bullets: [
      "Turns form fields into page content.",
      "Keeps annotations visible but no longer editable.",
      "One download, no upload.",
    ],
    features: [
      { title: "Nothing left to move", body: "After flattening, a signature cannot be dragged away and a field cannot be retyped. What you see is what the page is." },
      { title: "Forms stay readable", body: "Field values are drawn onto the page in place, so the form still looks like a form." },
      { title: "Ready to send", body: "A flattened PDF behaves the same in every reader and every printer." },
    ],
    notes: [
      { title: "One-way", body: "Flattening cannot be undone. Keep the original." },
      { title: "Signatures", body: "A digital signature is invalidated by rewriting the file." },
      { title: "File size", body: "Flattening a form with many pages can add a little size." },
    ],
    faqs: [
      { q: "Can I still fill the form afterwards?", a: "No. Flattening is what stops it being fillable." },
      { q: "Does it remove annotations?", a: "No, it keeps them visible and makes them part of the page." },
    ],
  },
  'pdf-unlock': {
    tagline: "Open a PDF you already have the password for.",
    bullets: [
      "Removes the password so the file opens freely.",
      "Also removes copy and print restrictions.",
      "Runs on your device.",
    ],
    features: [
      { title: "Your password, your file", body: "Enter the password you already know. The file is decrypted in the browser and saved without it." },
      { title: "Printing and copying allowed again", body: "Owner restrictions on printing, copying and editing are removed along with the password." },
      { title: "No upload", body: "A password never leaves your device because the file never leaves it either." },
    ],
    notes: [
      { title: "Not a cracker", body: "This needs the password. It cannot guess one, and it will not try." },
      { title: "Keep the original", body: "Save the unlocked copy under a new name." },
      { title: "Then protect it again", body: "If it needs to travel, lock it again with a password you can share." },
    ],
    faqs: [
      { q: "I forgot the password, can you open it?", a: "No. Without the password the file cannot be decrypted, here or anywhere else." },
      { q: "Does it remove print restrictions?", a: "Yes. The saved file has no password and no owner restrictions." },
    ],
  },
  'pdf-protect': {
    tagline: "Lock a PDF with a password, on your device.",
    bullets: [
      "AES-256 encryption, the strong kind.",
      "Set what the file may allow: printing, copying, editing.",
      "The password never leaves the page.",
    ],
    features: [
      { title: "Strong encryption", body: "The saved file is encrypted with AES-256, which is what banks and document systems use." },
      { title: "Permissions", body: "Decide whether the file may be printed, copied or edited once it is open." },
      { title: "Encrypted here", body: "The file is encrypted in the browser. There is no server to trust with your password." },
    ],
    notes: [
      { title: "There is no recovery", body: "If you forget the password, the file cannot be opened. Store it somewhere safe." },
      { title: "Some readers ignore permissions", body: "Permissions are respected by mainstream readers but are not a security boundary. The password is." },
      { title: "Then unlock", body: "Use Unlock PDF when you need the file without a password again." },
    ],
    faqs: [
      { q: "What encryption is used?", a: "AES-256, the current standard for PDF encryption." },
      { q: "Can I remove the password later?", a: "Yes, with Unlock PDF and the password you set." },
    ],
  },
  'pvc-card-maker': {
    tagline: "ID cards that print at the right size on PVC.",
    bullets: [
      "CR80 card size, 85.6 \u00d7 54 mm, with bleed.",
      "Auto-detect and crop from a photo or a PDF.",
      "300 DPI A4 sheets of 2, 4 or 10 cards.",
    ],
    features: [
      { title: "Cards at the true size", body: "The card is drawn at exactly 85.6 \u00d7 54 mm with 2 mm bleed and a safe margin, so a print shop or a home PVC printer gets it right first time." },
      { title: "Front and back", body: "Design both sides, then print them as two sheets or mirrored on one." },
      { title: "Sheets that match your printer", body: "Two, four or ten cards per A4 sheet with cut marks, at 300 DPI." },
    ],
    notes: [
      { title: "Photo quality matters", body: "A 300 DPI card needs a photo of at least 1011 \u00d7 638 pixels. A small WhatsApp photo will look soft." },
      { title: "Bleed and safe area", body: "Keep text inside the safe area; the outer 2 mm is trimmed off." },
      { title: "Print at 100%", body: "Print the sheet at actual size, with no \"fit to page\" scaling, or the card will not be 85.6 mm wide." },
    ],
    faqs: [
      { q: "What card size is used?", a: "CR80, the credit-card size: 85.6 \u00d7 54 mm, 3.375 \u00d7 2.125 inches." },
      { q: "Can I print at home?", a: "Yes, on an inkjet with PVC card stock, or send the PDF to a print shop." },
    ],
  },
  'qr-code-generator': {
    tagline: "QR codes for links, Wi-Fi and contact cards.",
    bullets: [
      "Links, Wi-Fi, vCard, email and SMS.",
      "Vector-clean at any size, with a quiet zone.",
      "Download as PNG or SVG, or print a sheet.",
    ],
    features: [
      { title: "The payloads people actually need", body: "A web address, a Wi-Fi login, your contact card, a pre-filled email or text, and plain text." },
      { title: "Scannable at small sizes", body: "Proper quiet zones and error correction, so the code still scans when it is 2 cm wide on a poster." },
      { title: "Print ready", body: "Download a PNG for screens or an SVG for print, at whatever size the artwork needs." },
    ],
    notes: [
      { title: "Test before printing", body: "Scan the code with a phone before you send 500 of them to print." },
      { title: "Short links scan better", body: "A long URL makes a dense code. Shorten it if the code will be small." },
      { title: "Wi-Fi codes", body: "The password is inside the code, so anyone who can scan it can join." },
    ],
    faqs: [
      { q: "Do these codes expire?", a: "No. They are generated here and contain the data directly, with no redirect service." },
      { q: "Can I change the destination later?", a: "No. A static code cannot be edited; make a new one." },
    ],
  },
};

/** Copy for a tool page, with a sensible fallback so a new tool never renders empty. */
export function toolContent(tool: ToolMeta): ToolContent {
  const found = CONTENT[tool.id];
  if (found) return found;
  return {
    tagline: tool.description,
    bullets: [
      'Runs entirely in your browser, with no upload and no account.',
      'Nothing is stored: close the tab and the file is gone.',
      'Check the result before you rely on it.',
    ],
    features: [
      { title: 'Private by design', body: 'The file is opened, changed and saved in this tab. Nothing is sent to a server.' },
      { title: 'One job, done properly', body: tool.description },
    ],
    notes: [
      { title: 'Check the result', body: 'Open the saved file before you send it on.' },
      { title: 'Keep the original', body: 'Save the output under a new name so the source stays untouched.' },
    ],
    faqs: [
      { q: 'Is it free?', a: 'Yes. Every tool here is free and needs no account.' },
      { q: 'Do you upload my file?', a: 'No. The file is processed in your browser and never leaves your device.' },
    ],
  };
}
