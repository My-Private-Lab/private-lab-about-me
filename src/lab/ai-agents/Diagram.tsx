import { useEffect, useId, useRef, useState } from 'react';
import type { Lang } from '../../i18n';
import type { ChapterId } from './article';
import {
  renderContext,
  renderHarness,
  renderOrchestration,
  renderRag,
  renderService,
} from './architecture';
import styles from './Diagram.module.css';
import { diagramMeta, MarkerDefs, type DiagramRender } from './figures';
import { renderMcp, renderPrompt, renderTools } from './sequences';

const DEFAULT_WIDTH = 720;
const MIN_WIDTH = 280;
const MAX_WIDTH = 770;

const clampWidth = (raw: number) =>
  Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, Math.round(raw)));

const RENDERERS: Record<ChapterId, (lang: Lang, width: number, prefix: string) => DiagramRender> = {
  prompt: renderPrompt,
  context: renderContext,
  rag: renderRag,
  tools: renderTools,
  mcp: renderMcp,
  harness: renderHarness,
  orchestration: renderOrchestration,
  service: renderService,
};

export function Diagram({ lang, id }: { lang: Lang; id: ChapterId }) {
  const figureRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const rawId = useId();
  const prefix = `dg-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const titleId = `${prefix}-t`;
  const descId = `${prefix}-d`;

  useEffect(() => {
    const node = figureRef.current;
    if (!node) return;
    const update = (nextRaw: number) => {
      if (nextRaw <= 0) return;
      setWidth(clampWidth(nextRaw));
    };
    update(node.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        update(entry.contentRect.width);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const meta = diagramMeta[lang][id];
  const { height, content } = RENDERERS[id](lang, width, prefix);

  return (
    <figure ref={figureRef} className={styles.plate}>
      <svg
        className={styles.svg}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <title id={titleId}>{meta.title}</title>
        <desc id={descId}>{meta.desc}</desc>
        <MarkerDefs prefix={prefix} />
        {content}
      </svg>
      <figcaption className={styles.caption}>{meta.caption}</figcaption>
    </figure>
  );
}
