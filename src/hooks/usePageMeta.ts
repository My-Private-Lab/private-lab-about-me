import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLang } from '../i18n';

interface PageMeta {
  title: string;
  description?: string;
  article?: boolean;
}

/** Replace the initial document metadata on client-side navigation, including exits from articles. */
export function usePageMeta({ title, description, article = false }: PageMeta): void {
  const { pathname } = useLocation();
  const { t } = useLang();
  const summary = description ?? t.home.metaDescription;

  useEffect(() => {
    document.title = title;
    const url = `https://isavin.dev${pathname}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    const set = (key: string, value: string) => {
      document.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.setAttribute('content', value);
    };
    set('description', summary);
    set('og:url', url);
    set('og:type', article ? 'article' : 'website');
    for (const prefix of ['og', 'twitter']) {
      set(`${prefix}:title`, title);
      set(`${prefix}:description`, summary);
    }
  }, [title, summary, pathname, article]);
}
