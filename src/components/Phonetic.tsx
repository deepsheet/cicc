import type { PhoneticPart } from '../types';

interface PhoneticProps {
  parts: PhoneticPart[];
  phonetic: string;
  className?: string;
}

export function Phonetic({ parts, phonetic, className = '' }: PhoneticProps) {
  return (
    <span
      className={`phonetic ${className}`.trim()}
      aria-label={`音标 ${phonetic}`}
    >
      <span aria-hidden="true" className="phonetic__slash">
        /
      </span>
      <span aria-hidden="true" className="phonetic__parts">
        {parts.map((part, index) =>
          part.highlight ? (
            <mark
              className="phonetic__core"
              key={`${part.text}-${index}`}
            >
              {part.text}
            </mark>
          ) : (
            <span key={`${part.text}-${index}`}>{part.text}</span>
          ),
        )}
      </span>
      <span aria-hidden="true" className="phonetic__slash">
        /
      </span>
    </span>
  );
}
