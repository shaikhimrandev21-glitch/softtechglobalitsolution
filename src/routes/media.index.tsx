import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import {
  Image as ImageIcon,
  Loader2,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useGalleryPhotoReplace, useGalleryPhotoUpload } from '@/components/blog/use-upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { blogHead } from '@/lib/blog/head';
import { isYouTubeUrl } from '@/lib/blog/schema';
import {
  addGalleryVideoFn,
  deleteGalleryItemFn,
  updateGalleryVideoFn,
} from '@/lib/gallery/gallery.functions';
import { adminGalleryQuery } from '@/lib/gallery/queries';

export const Route = createFileRoute('/media/')({
  ssr: false,
  head: () => blogHead('Media Admin', 'Upload and manage company photos and YouTube videos.'),
  component: LegacyMediaRedirect,
});

function LegacyMediaRedirect() {
  const navigate = useNavigate();
  useEffect(() => { void navigate({ to: '/admin', search: { section: 'media' }, replace: true }); }, [navigate]);
  return <p className="py-12 text-center text-muted-foreground">Opening the unified admin panel…</p>;
}

export function MediaAdminDashboard({ initialTab = 'photos' }: { initialTab?: 'photos' | 'videos' }) {
  const [tab, setTab] = useState<'photos' | 'videos'>(initialTab);
  const { data, isLoading, isError } = useQuery(adminGalleryQuery());
  const uploadPhoto = useGalleryPhotoUpload();
  const replacePhoto = useGalleryPhotoReplace();
  const addVideo = useServerFn(addGalleryVideoFn);
  const editVideo = useServerFn(updateGalleryVideoFn);
  const removeItem = useServerFn(deleteGalleryItemFn);
  const qc = useQueryClient();

  const [photoBusy, setPhotoBusy] = useState(false);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const addFileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const replaceTargetRef = useRef<string | null>(null);

  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [videoBusy, setVideoBusy] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editingVideoUrl, setEditingVideoUrl] = useState('');
  const [updatingVideoId, setUpdatingVideoId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function invalidateGallery() {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['gallery-admin'] }),
      qc.invalidateQueries({ queryKey: ['gallery-public-photos'] }),
      qc.invalidateQueries({ queryKey: ['gallery-public-videos'] }),
    ]);
  }

  async function handlePhotoFiles(files: FileList | null) {
    if (!files?.length) return;
    setPhotoBusy(true);
    let uploaded = 0;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name}: Only JPG, PNG, or WEBP photos are allowed.`);
        continue;
      }
      try {
        await uploadPhoto(file);
        uploaded += 1;
      } catch (error) {
        toast.error(`${file.name}: ${error instanceof Error ? error.message : 'Upload failed'}`);
      }
    }
    if (uploaded > 0) {
      toast.success(uploaded === 1 ? 'Photo uploaded' : `${uploaded} photos uploaded`);
    }
    setPhotoBusy(false);
    if (addFileInputRef.current) addFileInputRef.current.value = '';
  }

  function onDropPhotos(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    void handlePhotoFiles(event.dataTransfer.files);
  }

  function triggerReplacePhoto(id: string) {
    replaceTargetRef.current = id;
    replaceFileInputRef.current?.click();
  }

  async function handleReplaceFile(files: FileList | null) {
    const targetId = replaceTargetRef.current;
    const file = files?.[0];
    if (!targetId || !file) return;
    setReplacingId(targetId);
    try {
      await replacePhoto(targetId, file);
      toast.success('Photo updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update photo');
    } finally {
      setReplacingId(null);
      replaceTargetRef.current = null;
      if (replaceFileInputRef.current) replaceFileInputRef.current.value = '';
    }
  }

  async function handleAddYouTube(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = youtubeUrl.trim();
    if (!isYouTubeUrl(url)) {
      toast.error('Enter a valid YouTube video URL.');
      return;
    }
    setVideoBusy(true);
    try {
      await addVideo({ data: { url } });
      await invalidateGallery();
      setYoutubeUrl('');
      toast.success('YouTube video added');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not add video');
    } finally {
      setVideoBusy(false);
    }
  }

  async function handleUpdateYouTube(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const url = editingVideoUrl.trim();
    if (!isYouTubeUrl(url)) {
      toast.error('Enter a valid YouTube video URL.');
      return;
    }
    setUpdatingVideoId(id);
    try {
      await editVideo({ data: { id, url } });
      await invalidateGallery();
      setEditingVideoId(null);
      setEditingVideoUrl('');
      toast.success('YouTube video updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update video');
    } finally {
      setUpdatingVideoId(null);
    }
  }

  async function handleDelete(id: string, kind: 'photo' | 'video') {
    if (!window.confirm(`Delete this ${kind} permanently?`)) return;
    setDeletingId(id);
    try {
      await removeItem({ data: { id } });
      await invalidateGallery();
      toast.success(`${kind === 'photo' ? 'Photo' : 'Video'} deleted`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  }

  const photos = data?.photos ?? [];
  const videos = data?.videos ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Media Admin</p>
          <h1 className="mt-2 text-4xl font-bold">Manage Photos &amp; Videos</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload photos from your computer or add YouTube video URLs. Completely independent from blog media.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={tab === 'photos' ? 'default' : 'outline'}
            onClick={() => setTab('photos')}
          >
            <ImageIcon />
            Photos ({photos.length})
          </Button>
          <Button
            type="button"
            variant={tab === 'videos' ? 'default' : 'outline'}
            onClick={() => setTab('videos')}
          >
            <Video />
            Videos ({videos.length})
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="aspect-square animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
          Could not load media items. Please refresh or sign in again.
        </p>
      ) : tab === 'photos' ? (
        <section className="space-y-6">
          <input
            ref={addFileInputRef}
            type="file"
            multiple
            hidden
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => void handlePhotoFiles(event.target.files)}
          />
          <input
            ref={replaceFileInputRef}
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => void handleReplaceFile(event.target.files)}
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDropPhotos}
            className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
              dragOver ? 'border-primary bg-primary/5' : 'border-border bg-card/60'
            }`}
          >
            <Upload className="h-8 w-8 text-primary" />
            <div>
              <p className="font-semibold">Upload photos from your computer</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Drag and drop JPG, PNG, or WEBP images (up to 10 MB each), or click below
              </p>
            </div>
            <Button
              type="button"
              onClick={() => addFileInputRef.current?.click()}
              disabled={photoBusy}
            >
              {photoBusy ? <Loader2 className="animate-spin" /> : <Plus />}
              {photoBusy ? 'Uploading…' : 'Upload Photos'}
            </Button>
          </div>

          {photos.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">
              No photos uploaded yet. Upload your first photo above.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-card"
                >
                  <div className="aspect-square overflow-hidden bg-secondary">
                    <img
                      src={photo.url}
                      alt="Company photo"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-border p-2.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={replacingId === photo.id}
                      onClick={() => triggerReplacePhoto(photo.id)}
                    >
                      {replacingId === photo.id ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <RefreshCw />
                      )}
                      Update
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      title="Delete photo"
                      aria-label="Delete photo"
                      disabled={deletingId === photo.id}
                      onClick={() => void handleDelete(photo.id, 'photo')}
                    >
                      <Trash2 className="text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-6">
          <form
            onSubmit={(event) => void handleAddYouTube(event)}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center"
          >
            <Input
              type="url"
              value={youtubeUrl}
              onChange={(event) => setYoutubeUrl(event.target.value)}
              placeholder="Paste YouTube video URL (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)"
              aria-label="YouTube video URL"
              required
              className="flex-1"
            />
            <Button type="submit" disabled={videoBusy} className="shrink-0">
              {videoBusy ? <Loader2 className="animate-spin" /> : <Plus />}
              {videoBusy ? 'Adding…' : 'Add Video'}
            </Button>
          </form>

          {videos.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">
              No YouTube videos added yet. Paste a YouTube URL above.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => {
                const isEditing = editingVideoId === video.id;
                const fallbackThumb = video.youtube_id
                  ? `https://i.ytimg.com/vi/${video.youtube_id}/hqdefault.jpg`
                  : '';
                const thumbSrc =
                  video.thumbnail ||
                  (video.youtube_id
                    ? `https://i.ytimg.com/vi/${video.youtube_id}/maxresdefault.jpg`
                    : '');
                return (
                  <div
                    key={video.id}
                    className="group overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    <a
                      href={
                        video.youtube_id
                          ? `https://www.youtube.com/watch?v=${video.youtube_id}`
                          : video.url
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative block aspect-video overflow-hidden bg-secondary"
                    >
                      <img
                        src={thumbSrc}
                        alt="YouTube video thumbnail"
                        loading="lazy"
                        onError={(event) => {
                          if (fallbackThumb && event.currentTarget.src !== fallbackThumb) {
                            event.currentTarget.src = fallbackThumb;
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-primary shadow-md">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </div>
                    </a>

                    {isEditing ? (
                      <form
                        onSubmit={(event) => void handleUpdateYouTube(event, video.id)}
                        className="flex items-center gap-2 border-t border-border p-3"
                      >
                        <Input
                          type="url"
                          value={editingVideoUrl}
                          onChange={(event) => setEditingVideoUrl(event.target.value)}
                          placeholder="Paste new YouTube URL"
                          aria-label="New YouTube URL"
                          required
                          className="h-9 flex-1"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={updatingVideoId === video.id}
                        >
                          {updatingVideoId === video.id ? <Loader2 className="animate-spin" /> : 'Save'}
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label="Cancel update"
                          onClick={() => {
                            setEditingVideoId(null);
                            setEditingVideoUrl('');
                          }}
                        >
                          <X />
                        </Button>
                      </form>
                    ) : (
                      <div className="flex items-center justify-end gap-2 border-t border-border p-2.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingVideoId(video.id);
                            setEditingVideoUrl(
                              video.youtube_id
                                ? `https://www.youtube.com/watch?v=${video.youtube_id}`
                                : video.url,
                            );
                          }}
                        >
                          <Pencil />
                          Update
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          title="Delete video"
                          aria-label="Delete video"
                          disabled={deletingId === video.id}
                          onClick={() => void handleDelete(video.id, 'video')}
                        >
                          <Trash2 className="text-destructive" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
