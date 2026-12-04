import { queryOptions } from '@tanstack/react-query';
import {
  listAdminGalleryFn,
  listPublicGalleryPhotos,
  listPublicGalleryVideos,
} from './gallery.functions';

export const publicGalleryPhotosQuery = (page = 0, limit = 24) =>
  queryOptions({
    queryKey: ['gallery-public-photos', page, limit],
    queryFn: () => listPublicGalleryPhotos({ data: { page, limit } }),
    staleTime: 0,
  });

export const publicGalleryVideosQuery = (page = 0, limit = 24) =>
  queryOptions({
    queryKey: ['gallery-public-videos', page, limit],
    queryFn: () => listPublicGalleryVideos({ data: { page, limit } }),
    staleTime: 0,
  });

export const adminGalleryQuery = () =>
  queryOptions({
    queryKey: ['gallery-admin'],
    queryFn: () => listAdminGalleryFn(),
    staleTime: 0,
  });
