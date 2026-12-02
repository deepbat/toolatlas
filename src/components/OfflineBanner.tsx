import { useEffect, useState } from 'react';

/** Shows when the connection drops, and when a new version has taken over. Both are plain status messages. */
export default function OfflineBanner() {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [updated, setUpdated] = useState(false);
  const [ready,setReady]=useState(false);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    let hadController = Boolean(navigator.serviceWorker?.controller);
    const changed = () => { if (hadController) setUpdated(true); hadController = true; };
    navigator.serviceWorker?.addEventListener('controllerchange', changed);
    let timer:ReturnType<typeof setTimeout>;
    const message=(e:MessageEvent)=>{if(e.data?.type==='OFFLINE_READY'){setReady(true);timer=setTimeout(()=>setReady(false),7000);}};
    navigator.serviceWorker?.addEventListener('message',message);
    return () => { clearTimeout(timer);navigator.serviceWorker?.removeEventListener('message',message);window.removeEventListener('online', on); window.removeEventListener('offline', off); navigator.serviceWorker?.removeEventListener('controllerchange', changed); };
  }, []);
  if(online&&!updated&&ready)return <div role="status" className="fixed bottom-[88px] left-4 right-4 z-50 flex items-center justify-between gap-3 rounded-lg border-2 border-line bg-surface p-3 text-xs font-bold shadow-brut lg:bottom-4 lg:left-auto lg:max-w-sm">Ready for offline use. This release is saved on your device.<button aria-label="Dismiss offline notice" onClick={()=>setReady(false)}>×</button></div>;
  if (online && !updated) return null;
  return (
    <div role="status" data-testid="offline-banner" className="border-b border-line bg-raised px-5 py-2 text-center text-sm text-fg">
      {!online ? 'You are offline. Tools that were saved for offline use still work. Anything that needs the internet will wait until you are back.' : (
        <>A new version of Deepak's Tool is ready. <button type="button" className="text-accent underline" onClick={() => location.reload()}>Reload to use it</button></>
      )}
    </div>
  );
}
