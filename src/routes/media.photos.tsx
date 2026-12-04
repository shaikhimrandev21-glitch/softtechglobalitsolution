import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { zodValidator, fallback } from '@tanstack/zod-adapter';
import { publicGalleryPhotosQuery } from '@/lib/gallery/queries';
import { blogHead } from '@/lib/blog/head';
import { Button } from '@/components/ui/button';
import {
  ASYMMETRIC_GALLERY_SHAPES,
  MediaLightbox,
  MediaPublicShell,
} from '@/components/media/media-gallery';

export const Route = createFileRoute('/media/photos')({
  validateSearch: zodValidator(z.object({ page: fallback(z.number().int(), 0).default(0) })),
  loaderDeps: ({ search }) => ({ page: search['page'] }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(publicGalleryPhotosQuery(Math.max(0, deps.page), 24)),
  head: () => blogHead('Photos', 'Browse photos from SoftTech Global IT Solutions.'),
  errorComponent: () => (
    <p className="py-16 text-center text-muted-foreground">Photos could not be loaded.</p>
  ),
  component: PhotosPage,
});

function PhotosPage() {
  const { page: raw } = Route.useSearch();
  const page = Math.max(0, raw);
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(publicGalleryPhotosQuery(page, 24));
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  return (
    <MediaPublicShell
      eyebrow="SoftTech Global IT Solutions"
      title="Photo Gallery"
      description="Explore highlights from our creative work, team moments, and digital projects."
      active="photos"
    >
      {data.items.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card/50 py-20 text-center text-muted-foreground">
          <p className="text-lg font-medium">No photos yet.</p>
          <p className="mt-2 text-sm">Photos uploaded by the company will appear here.</p>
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
              return (
                <article
                  key={item.id}
                  role="listitem"
                  className={`group relative overflow-hidden border border-border/80 bg-card shadow-[var(--shadow-soft)] ${shapeClass}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedUrl(item.url)}
                    aria-label="View photo"
                    className="block h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <img
                      src={item.url}
                      alt="SoftTech Global gallery photo"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out will-change-transform group-hover:scale-110"
                    />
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
        open={Boolean(selectedUrl)}
        onClose={() => setSelectedUrl(null)}
        label="Photo preview"
      >
        {selectedUrl && (
          <img
            src={selectedUrl}
            alt="SoftTech Global photo preview"
            className="max-h-[82vh] w-full rounded-tl-[2.5rem] rounded-tr-2xl rounded-br-[2.5rem] rounded-bl-2xl object-contain"
          />
        )}
      </MediaLightbox>
    </MediaPublicShell>
  );
}
