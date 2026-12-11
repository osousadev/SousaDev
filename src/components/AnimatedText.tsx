import { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { computeCharOpacityRange } from '../utils/portfolioMath';

export interface AnimatedTextProps {
  text: string;
  className?: string;
}

interface CharacterSpanProps {
  char: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function CharacterSpan({ char, index, total, progress }: CharacterSpanProps) {
  const { start, end } = computeCharOpacityRange(index, total);
  const opacity = useTransform(progress, [start, end], [0.2, 1]);

  return (
    <span className="relative inline-block">
      <span aria-hidden="true" className="invisible">
        {char}
      </span>
      <motion.span
        style={{ opacity }}
        className="absolute inset-0"
      >
        {char}
      </motion.span>
    </span>
  );
}

export function AnimatedText({ text, className = '' }: AnimatedTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  });

  const tokens = useMemo(() => {
    const words = text.split(' ');
    const totalChars = text.length;
    let cursor = 0;

    return words.map((word, wordIdx) => {
      const chars = Array.from(word).map((char) => {
        const currentIndex = cursor;
        cursor += 1;
        return { char, index: currentIndex };
      });
      if (wordIdx < words.length - 1) {
        cursor += 1;
      }
      return { wordIdx, chars, totalChars };
    });
  }, [text]);

  return (
    <p ref={containerRef} className={className} aria-label={text}>
      {tokens.map((wordGroup, idx) => (
        <span key={wordGroup.wordIdx} aria-hidden="true">
          <span className="inline-block whitespace-nowrap">
            {wordGroup.chars.map((item) => (
              <CharacterSpan
                key={item.index}
                char={item.char}
                index={item.index}
                total={wordGroup.totalChars}
                progress={scrollYProgress}
              />
            ))}
          </span>
          {idx < tokens.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
