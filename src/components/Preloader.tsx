import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        // Reveal animation
        gsap.to(containerRef.current, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 1,
          ease: 'power4.inOut',
          onComplete: () => {
            document.documentElement.classList.remove('is-loading');
            onComplete();
          },
        });
      },
    });

    // Counter animation
    const obj = { val: 0 };
    tl.to(obj, {
      val: 100,
      duration: 2.5,
      ease: 'power2.inOut',
      onUpdate: () => {
        setCounter(Math.round(obj.val));
      },
    });

    // Progress bar
    tl.to(
      progressBarRef.current,
      {
        width: '100%',
        duration: 2.5,
        ease: 'power2.inOut',
      },
      0
    );

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9998] flex flex-col items-center justify-center"
      style={{
        backgroundColor: 'var(--color-bg)',
        clipPath: 'inset(0 0 0 0)',
      }}
    >
      {/* Logo / Name */}
      <div
        className="mb-12 flex items-center gap-3 text-[10px] tracking-[0.35em] uppercase"
        style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-text-muted)',
        }}
      >
        <span className="w-1.5 h-1.5 bg-accent" />
        Linh Dang Quang <span className="text-text-dim">— Vol. 2026</span>
      </div>

      {/* Counter */}
      <div className="relative mb-10">
        <span
          ref={counterRef}
          className="display text-7xl md:text-9xl font-light tabular-nums"
          style={{ color: 'var(--color-text)' }}
        >
          {counter}
        </span>
        <span
          className="text-2xl md:text-4xl ml-1"
          style={{
            fontFamily: 'var(--font-serif)',
            fontStyle: 'italic',
            color: 'var(--color-accent)',
          }}
        >
          %
        </span>
      </div>

      {/* Press run progress */}
      <div className="w-64 md:w-72">
        <div className="flex items-center justify-between mb-2 text-[9px] tracking-[0.3em] uppercase">
          <span
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-dim)' }}
          >
            Paper feed
          </span>
          <span
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-dim)' }}
          >
            Press run
          </span>
        </div>
        <div className="relative h-[2px] bg-border">
          {/* Registration marks at each end */}
          <span className="absolute -left-1 -top-[5px] w-px h-[12px] bg-text-dim" />
          <span className="absolute -right-1 -top-[5px] w-px h-[12px] bg-text-dim" />
          <div
            ref={progressBarRef}
            className="h-full w-0"
            style={{ backgroundColor: 'var(--color-accent)' }}
          />
        </div>
      </div>
    </div>
  );
}
