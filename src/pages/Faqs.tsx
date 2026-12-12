import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { TOOLS } from '../lib/catalog';

const FAQS: { q: string; a: string }[] = [
  { q: 'Is it really free?', a: 'Yes. Every tool is free, with no account, no trial and no file limit beyond what your device can handle.' },
  { q: 'Where do my files go?', a: 'Nowhere. The file is opened, changed and saved inside your browser tab. Nothing is uploaded, so there is no server copy to delete and no queue to wait in.' },
  { q: 'Does it work offline?', a: 'Once the page has loaded it keeps working with the network off. Install it from your browser menu to keep it on your home screen.' },
  { q: 'Is there a file size limit?', a: 'Only your device\u2019s memory. Very large PDFs (hundreds of megabytes) need a desktop browser; a phone will struggle with the same file.' },
  { q: 'Why does a scan fail to convert?', a: 'A scan is a picture of words, not text. Run OCR PDF first to add a text layer, then convert that result.' },
  { q: 'Can I use these tools at work?', a: 'Yes. Nothing leaves the device, which is usually easier to approve than a service that uploads documents.' },
  { q: 'Do you keep any record of what I open?', a: 'No. A list of recently used tools is kept in your own browser storage and can be cleared at any time; it never contains file contents.' },
  { q: 'Can I report a bug or ask for a tool?', a: 'Yes, through the contact page or the GitHub issue link at the bottom of every tool page.' },
];

export default function FaqsPage() {
  const [open, setOpen] = useState<string | null>(FAQS[0].q);
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-4xl font-black sm:text-5xl">Frequently asked questions</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {TOOLS.length} tools, all running in your browser. These are the questions people ask most.
      </p>
      <div className="mt-8 border-t-2 border-line">
        {FAQS.map((faq) => (
          <div key={faq.q} className="border-b-2 border-line">
            <button type="button" onClick={() => setOpen(open === faq.q ? null : faq.q)} aria-expanded={open === faq.q} className="flex w-full items-center justify-between gap-4 py-4 text-left">
              <span className="text-[14px] font-bold">{faq.q}</span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition ${open === faq.q ? 'rotate-180' : ''}`} />
            </button>
            {open === faq.q && <p className="pb-4 text-[13.5px] leading-relaxed text-muted">{faq.a}</p>}
          </div>
        ))}
      </div>
      <div className="brut mt-10 p-6">
        <h2 className="text-lg font-extrabold">Still stuck?</h2>
        <p className="mt-1.5 text-[13px] text-muted">Tell us what you were doing and which tool it was. Include the browser and device if you can.</p>
        <Link to="/contact" className="btn-yellow mt-4">Contact</Link>
      </div>
    </div>
  );
}
