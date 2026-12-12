import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const PdfStudio = lazy(() => import('./studio/PdfStudio'));
const PdfSuite = lazy(() => import('./pdfsuite/Suite'));
const PdfEditor = lazy(() => import('./pdf-editor/App'));
const PdfMerge = lazy(() => import('./pdf-merge/App'));
const PvcCard = lazy(() => import('./new/PvcCard'));
const QrCode = lazy(() => import('./qr-code-generator/App'));

const PdfMetadata = lazy(() => import('./pftools/PdfMetadata'));
const PdfConverter = lazy(() => import('./pftools/PdfConverter'));
const PdfReader = lazy(() => import('./pftools/PdfReader'));
const ImageToPdf = lazy(() => import('./pftools/ImageToPdf'));
const PdfToMarkdown = lazy(() => import('./pftools/PdfToMarkdown'));
const PdfToExcel = lazy(() => import('./pftools/PdfToExcel'));
const PdfToPpt = lazy(() => import('./pftools/PdfToPpt'));
const PptToPdf = lazy(() => import('./pftools/PptToPdf'));
const EpubToPdf = lazy(() => import('./pftools/EpubToPdf'));
const MobiToPdf = lazy(() => import('./pftools/MobiToPdf'));
const ScanToPdf = lazy(() => import('./pftools/ScanToPdf'));

/**
 * The PrintFriendly tool set, plus the PVC card maker Deepak asked to keep.
 * Every id here must exist in the catalogue (checked at build time by
 * registry.check.ts).
 */
const REGISTRY = {
  // Convert & Optimize
  'pdf-compress': PdfStudio,
  'pdf-converter': PdfConverter,
  'pdf-merge': PdfMerge,
  'pdf-split': PdfStudio,
  'pdf-ocr': PdfSuite,
  'pdf-repair': PdfSuite,

  // Convert from PDF
  'pdf-to-word': PdfSuite,
  'pdf-to-excel': PdfToExcel,
  'pdf-to-jpg': PdfStudio,
  'pdf-to-ppt': PdfToPpt,
  'pdf-to-markdown': PdfToMarkdown,

  // Convert to PDF
  'word-to-pdf': PdfSuite,
  'excel-to-pdf': PdfSuite,
  'ppt-to-pdf': PptToPdf,
  'jpg-to-pdf': ImageToPdf,
  'png-to-pdf': ImageToPdf,
  'webp-to-pdf': ImageToPdf,
  'tiff-to-pdf': ImageToPdf,
  'heic-to-pdf': ImageToPdf,
  'epub-to-pdf': EpubToPdf,
  'mobi-to-pdf': MobiToPdf,
  'scan-to-pdf': ScanToPdf,

  // View & Edit
  'pdf-editor': PdfEditor,
  'pdf-reader': PdfReader,
  'pdf-watermark': PdfSuite,
  'pdf-metadata': PdfMetadata,

  // Sign & Security
  'pdf-sign': PdfSuite,
  'pdf-flatten': PdfSuite,
  'pdf-unlock': PdfSuite,
  'pdf-protect': PdfSuite,

  // Print & Cards
  'pvc-card-maker': PvcCard,
  'qr-code-generator': QrCode,
};

export const TOOL_COMPONENTS: Record<string, LazyExoticComponent<ComponentType>> = REGISTRY;

export default TOOL_COMPONENTS;
