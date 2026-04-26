import { useEffect } from 'react';

interface MetaTagsProps {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'product';
}

export function MetaTags({ title, description, image, type = 'website' }: MetaTagsProps) {
  const siteName = 'Naturals by Earth';
  const fullTitle = title.includes(siteName) ? title : `${title} — ${siteName}`;
  const desc = description || 'Clean botanical skincare rooted in nature. Made for every skin type.';

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (nameOrProp: string, content: string) => {
      const isOg = nameOrProp.startsWith('og:') || nameOrProp.startsWith('twitter:');
      const attr = isOg ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${nameOrProp}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, nameOrProp);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', desc);
    setMeta('og:title', fullTitle);
    setMeta('og:description', desc);
    setMeta('og:type', type);
    setMeta('og:site_name', siteName);
    if (image) setMeta('og:image', image);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', fullTitle);
    setMeta('twitter:description', desc);
  }, [fullTitle, desc, image, type]);

  return null;
}
