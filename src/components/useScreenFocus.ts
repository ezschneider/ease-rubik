import { useEffect, useRef } from 'react';
import { ptBR } from '../i18n/pt-BR.ts';

/**
 * Screen change handoff: sets the tab title and (optionally) moves focus to the new h1,
 * so keyboard and screen-reader users know the screen changed.
 */
export function useScreenFocus(title: string, focus = true) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = title === ptBR.appName ? title : ptBR.docTitle(title);
    if (focus) ref.current?.focus();
  }, [title, focus]);
  return ref;
}
