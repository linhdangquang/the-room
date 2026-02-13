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
        className="mb-12 text-sm tracking-[0.3em] uppercase"
        style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-text-muted)',
        }}
      >
        Linh Dang Quang
      </div>

      {/* Counter */}
      <div className="relative mb-8">
        <span
          ref={counterRef}
          className="text-7xl md:text-9xl font-bold tabular-nums"
          style={{
            fontFamily: 'var(--font-display)',
            color: 'var(--color-text)',
          }}
        >
          {counter}
        </span>
        <span
          className="text-2xl md:text-4xl font-light ml-1"
          style={{
            fontFamily: 'var(--font-display)',
            color: 'var(--color-accent)',
          }}
        >
          %
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-48 h-[1px] bg-border overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full w-0"
          style={{ backgroundColor: 'var(--color-accent)' }}
        />
      </div>
    </div>
  );
}
