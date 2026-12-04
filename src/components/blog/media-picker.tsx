import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { mediaQuery } from '@/lib/blog/queries';
import { useMediaUpload } from './use-upload';

export interface PickedMedia { id: string; url: string; label: string }
export function MediaPicker({ open, kind, onOpenChange, onPick }: { open: boolean; kind: 'image' | 'video'; onOpenChange: (v: boolean) => void; onPick: (m: PickedMedia) => void }) {
  const { data, isLoading } = useQuery({ ...mediaQuery(0), enabled: open });
  const upload = useMediaUpload();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const items = (data?.media ?? []).filter((m) => m.kind === kind);
  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try { const m = await upload(file); if (m.kind !== kind) throw new Error(`Please choose ${kind === 'image' ? 'an image' : 'a video'} file.`); onPick({ id: m.id, url: m.url, label: file.name }); onOpenChange(false); toast.success('Uploaded'); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Upload failed'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
    <DialogHeader><DialogTitle>{kind === 'image' ? 'Choose an image' : 'Choose a video'}</DialogTitle><DialogDescription>{kind === 'image' ? 'JPG, PNG or WEBP up to 10 MB.' : 'MP4 or WEBM up to 100 MB.'}</DialogDescription></DialogHeader>
    <input ref={input} type="file" hidden accept={kind === 'image' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm'} onChange={(e) => void onFile(e.target.files?.[0])} />
    <Button type="button" onClick={() => input.current?.click()} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Upload />}Upload new {kind}</Button>
    {isLoading ? <p className="py-8 text-center text-sm text-muted-foreground">Loading library…</p> : items.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">No {kind}s in the library yet.</p> :
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{items.map((m) => <button type="button" key={m.id} onClick={() => { onPick({ id: m.id, url: m.url, label: m.label }); onOpenChange(false); }} className="overflow-hidden rounded-md border border-border text-left hover:border-primary">
        {kind === 'image' ? <img src={m.url} alt={m.label} className="aspect-video w-full object-cover" loading="lazy" /> : <video src={m.url} preload="metadata" className="aspect-video w-full bg-secondary" />}
        <span className="block truncate px-2 py-1 text-xs">{m.label || 'Untitled'}</span></button>)}</div>}
  </DialogContent></Dialog>;
}
