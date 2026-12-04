const SITE_URL = import.meta.env['VITE_SITE_URL'] || 'https://drkapilkhandelwal.com';
const SHARE_IMAGE = `${SITE_URL}/img/carousel-1.jpg`;

export function blogHead(title: string, description: string, image?: string | null, canonical?: string) {
  return { meta: [
    { title: `${title} — SoftTech Global` },
    { name: 'description', content: description },
    { property: 'og:title', content: `${title} — SoftTech Global` },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { property: 'og:image', content: image?.startsWith('https://') ? image : image?.startsWith('/') ? `${SITE_URL}${image}` : SHARE_IMAGE },
    { name: 'twitter:image', content: image?.startsWith('https://') ? image : image?.startsWith('/') ? `${SITE_URL}${image}` : SHARE_IMAGE },
    { property: 'og:site_name', content: 'SoftTech Global IT Solutions' },
    ...(canonical ? [{ property: 'og:url', content: canonical }] : []),
  ], ...(canonical ? { links: [{ rel: 'canonical', href: canonical }] } : {}) };
}
