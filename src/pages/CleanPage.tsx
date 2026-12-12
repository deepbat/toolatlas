import { Suspense, lazy } from 'react';
import { useSearchParams } from 'react-router-dom';

const WebPageCleanup = lazy(() => import('../tools/pftools/WebPageCleanup'));

export default function CleanPage() {
  const [params] = useSearchParams();
  const url = params.get('url') ?? '';
  return (
    <div className="container-page max-w-4xl py-10">
      <h1 className="text-4xl font-black sm:text-5xl">Clean up a web page</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Paste a link to get the article without the ads, menus and cookie bars, then print it or save it as a PDF.
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-40 animate-pulse border-2 border-line bg-surface/60" />}>
          <WebPageCleanup initialUrl={url} />
        </Suspense>
      </div>
    </div>
  );
}
