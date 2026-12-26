import type { CSSProperties } from 'react';

interface AssistantMarkProps {
  readonly state?: 'idle' | 'thinking';
  readonly className?: string;
}

/**
 * The assistant's logo: four petals around a point. It breathes on its own, opens when the
 * element with the class "mark-host" is hovered, and its petals light up in turn while an answer
 * is being written. The motion is in index.css.
 */
export function AssistantMark({ state = 'idle', className = '' }: AssistantMarkProps) {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true" data-state={state} className={`assistant-mark ${className}`}>
      <g className="mark-breath">
        <g className="mark-flower">
          {[0, 1, 2, 3].map((i) => (
            <g key={i} style={{ transform: `rotate(${i * 90}deg)` }}>
              <path
                className="mark-petal"
                style={{ '--i': i } as CSSProperties}
                d="M20 17.2C14.4 14.2 13.8 7.4 20 3.4C26.2 7.4 25.6 14.2 20 17.2Z"
              />
            </g>
          ))}
        </g>
        <circle className="mark-heart" cx="20" cy="20" r="1.9" />
      </g>
    </svg>
  );
}
