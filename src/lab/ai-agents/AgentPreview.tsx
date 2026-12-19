import { useId } from 'react';
import type { Lang } from '../../i18n';
import { overview } from './overview';

export function AgentPreview({ lang }: { lang: Lang }) {
  const text = overview[lang].diagram;
  const id = useId();
  return (
    <svg viewBox="0 0 360 134" width="100%" role="img" aria-label={text.label}>
      <defs>
        <marker id={id} viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1L7 4L1 7" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" />
        </marker>
      </defs>
      <g fill="none" stroke="var(--color-primary)" strokeWidth="1.45" markerEnd={`url(#${id})`}>
        <path d="M97 53H132" />
        <path d="M224 53H257" />
        <path d="M259 69H227" />
        <path d="M135 69H100" />
      </g>
      <g fill="var(--color-surface-container-low)" stroke="var(--color-outline-variant)">
        <rect x="9" y="41" width="88" height="40" rx="5" />
        <rect x="259" y="41" width="92" height="40" rx="5" />
      </g>
      <rect x="135" y="41" width="89" height="40" rx="5" fill="var(--color-primary)" />
      <g textAnchor="middle" fontSize="14" fontWeight="500" fill="var(--color-on-surface)" fontFamily="var(--font-heading)">
        <text x="53" y="66">{text.model}</text>
        <text x="179.5" y="66" fill="var(--color-on-primary)">{text.harness}</text>
        <text x="305" y="66">{text.test}</text>
      </g>
      <g textAnchor="middle" fontSize="14" fontWeight="500" fill="var(--color-primary)">
        <text x="180" y="24">{text.request} →</text>
        <text x="180" y="111">← {text.result}</text>
      </g>
    </svg>
  );
}
