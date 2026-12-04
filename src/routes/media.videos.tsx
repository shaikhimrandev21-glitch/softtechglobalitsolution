import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { zodValidator, fallback } from '@tanstack/zod-adapter';
import { Play } from 'lucide-react';
import { publicGalleryVideosQuery } from '@/lib/gallery/queries';
import { blogHead } from '@/lib/blog/head';
import { Button } from '@/components/ui/button';
import {
  ASYMMETRIC_GALLERY_SHAPES,
  MediaLightbox,
  MediaPublicShell,
} from '@/components/media/media-gallery';

export const Route = createFileRoute('/media/videos')({
  validateSearch: zodValidator(z.object({ page: fallback(z.number().int(), 0).default(0) })),
  loaderDeps: ({ search }) => ({ page: search['page'] }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(publicGalleryVideosQuery(Math.max(0, deps.page), 24)),
  head: () => blogHead('Videos', 'Watch videos from SoftTech Global IT Solutions.'),
  errorComponent: () => (
    <p className="py-16 text-center text-muted-foreground">Videos could not be loaded.</p>
  ),
  component: VideosPage,
});

function VideosPage() {
  const { page: raw } = Route.useSearch();
  const page = Math.max(0, raw);
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(publicGalleryVideosQuery(page, 24));
  const [activeVideo, setActiveVideo] = useState<{ embedUrl: string; watchUrl: string } | null>(
    null,
  );

  return (
    <MediaPublicShell
      eyebrow="SoftTech Global IT Solutions"
      title="Video Gallery"
      description="Watch our company showcases, client stories, and digital insights."
      active="videos"
    >
      {data.items.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card/50 py-20 text-center text-muted-foreground">
          <p className="text-lg font-medium">No videos yet.</p>
          <p className="mt-2 text-sm">Videos added by the company will appear here.</p>
        </div>
      ) : (
        <>
          <div
            className="grid grid-flow-dense grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
            role="list"
          >
            {data.items.map((item, index) => {
              const shapeClass =
                ASYMMETRIC_GALLERY_SHAPES[index % ASYMMETRIC_GALLERY_SHAPES.length];
              const youtubeId = item.youtube_id;
              const fallbackThumb = youtubeId
                ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
                : '';
              const thumbnail =
                item.thumbnail ||
                (youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg` : '');
              const embedUrl = youtubeId
                ? `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`
                : item.url;
              const watchUrl = youtubeId
                ? `https://www.youtube.com/watch?v=${youtubeId}`
                : item.url;

              return (
                <article
                  key={item.id}
                  role="listitem"
                  className={`group relative overflow-hidden border border-border/80 bg-card shadow-[var(--shadow-soft)] ${shapeClass}`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideo({ embedUrl, watchUrl })}
                    aria-label="Play video"
                    className="relative block h-full w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <img
                      src={thumbnail}
                      alt="SoftTech Global video thumbnail"
                      loading="lazy"
                      onError={(event) => {
                        if (fallbackThumb && event.currentTarget.src !== fallbackThumb) {
                          event.currentTarget.src = fallbackThumb;
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out will-change-transform group-hover:scale-110"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors duration-500 group-hover:bg-black/40">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg backdrop-blur-sm transition-transform duration-500 ease-out group-hover:scale-110">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          {data.total > 24 && (
            <div className="mt-10 flex justify-center gap-4">
              <Button
                variant="outline"
                disabled={!page}
                onClick={() => void navigate({ search: { page: page - 1 } })}
              >
                Previous
              </Button>
              <span className="self-center text-sm text-muted-foreground">
                Page {page + 1} of {Math.ceil(data.total / 24)}
              </span>
              <Button
                variant="outline"
                disabled={(page + 1) * 24 >= data.total}
                onClick={() => void navigate({ search: { page: page + 1 } })}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      <MediaLightbox
        open={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        label="Video player"
      >
        {activeVideo && (
          <div className="overflow-hidden rounded-tl-[2.5rem] rounded-tr-2xl rounded-br-[2.5rem] rounded-bl-2xl border border-white/15 bg-black shadow-2xl">
            <div className="aspect-video w-full">
              <iframe
                src={activeVideo.embedUrl}
                title="Company video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        )}
      </MediaLightbox>
    </MediaPublicShell>
  );
}
