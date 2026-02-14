import { useRef } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';

export default function Hero({ isReady }: { isReady: boolean }) {
  const containerRef = useRef<HTMLElement>(null);
  const nameTopRef = useRef<HTMLDivElement>(null);
  const nameBottomRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Set initial states immediately (before preloader finishes)
      // Characters start hidden and offset
      if (nameTopRef.current) {
        const chars = nameTopRef.current.querySelectorAll('.char');
        gsap.set(chars, { yPercent: 120, rotateX: -40, opacity: 0 });
      }
      if (nameBottomRef.current) {
        const chars = nameBottomRef.current.querySelectorAll('.char');
        gsap.set(chars, { yPercent: 120, rotateX: -40, opacity: 0 });
      }
      // Role label starts hidden
      gsap.set(roleRef.current, { y: -20, opacity: 0 });
      // Line starts scaled down
      gsap.set(lineRef.current, { scaleX: 0 });
      // Tagline and scroll indicator start hidden
      gsap.set(taglineRef.current, { y: 30, opacity: 0 });
      gsap.set(scrollIndicatorRef.current, { opacity: 0, y: -10 });

      if (!isReady) return;

      const tl = gsap.timeline({ delay: 0.2 });

      // Role label fade in from top
      tl.to(roleRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
      });

      // Split text reveal for first name
      if (nameTopRef.current) {
        const chars = nameTopRef.current.querySelectorAll('.char');
        tl.to(
          chars,
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            duration: 1,
            ease: 'power4.out',
            stagger: 0.04,
          },
          '-=0.6',
        );
      }

      // Split text reveal for last name
      if (nameBottomRef.current) {
        const chars = nameBottomRef.current.querySelectorAll('.char');
        tl.to(
          chars,
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            duration: 1,
            ease: 'power4.out',
            stagger: 0.04,
          },
          '-=0.7',
        );
      }

      // Line divider
      tl.to(
        lineRef.current,
        {
          scaleX: 1,
          duration: 1,
          ease: 'power4.inOut',
        },
        '-=0.5',
      );

      // Tagline fade up
      tl.to(
        taglineRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        },
        '-=0.4',
      );

      // Scroll indicator
      tl.to(
        scrollIndicatorRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
        },
        '-=0.2',
      );

      // Scroll indicator bounce loop
      gsap.to(scrollIndicatorRef.current, {
        y: 8,
        duration: 1.5,
        ease: 'power1.inOut',
        repeat: -1,
        yoyo: true,
        delay: 3,
      });
    },
    { scope: containerRef, dependencies: [isReady] },
  );

  const splitChars = (text: string) =>
    text.split('').map((char, i) => (
      <span
        key={i}
        className='char inline-block'
        style={{ perspective: '600px', opacity: 0 }}
      >
        {char === ' ' ? '\u00A0' : char}
      </span>
    ));

  return (
    <section
      ref={containerRef}
      id='hero'
      className='relative h-screen flex flex-col items-center justify-center overflow-hidden px-6'
    >
      {/* Background gradient blob */}
      <div
        className='gradient-blob w-150 h-150 -top-32 -right-32'
        style={{
          background:
            'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Role label */}
      <div
        ref={roleRef}
        className='mb-6 text-xs tracking-[0.3em] uppercase text-text-muted'
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        Software Developer
      </div>

      {/* Name - oversized split text */}
      <div className='text-center'>
        <div ref={nameTopRef} className='overflow-hidden'>
          <h1
            className='text-[12vw] md:text-[10vw] lg:text-[8vw] font-bold leading-[0.9] tracking-tight'
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {splitChars('LINH')}
          </h1>
        </div>
        <div ref={nameBottomRef} className='overflow-hidden'>
          <h1
            className='text-[12vw] md:text-[10vw] lg:text-[8vw] font-bold leading-[0.9] tracking-tight'
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {splitChars('DANG')}
          </h1>
        </div>
      </div>

      {/* Accent line */}
      <div
        ref={lineRef}
        className='w-16 h-0.5 my-6 origin-left'
        style={{ backgroundColor: 'var(--color-accent)' }}
      />

      {/* Tagline */}
      <div
        ref={taglineRef}
        className='text-center max-w-md text-text-muted text-sm md:text-base leading-relaxed'
        style={{ fontFamily: 'var(--font-body)' }}
      >
        Building web &amp; mobile applications with
        <span className='text-accent'> React</span>,
        <span className='text-text'> Flutter</span>, and
        <span className='text-accent'> modern technologies</span>.
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollIndicatorRef}
        className='absolute bottom-10 flex flex-col items-center gap-2'
      >
        <span
          className='text-[10px] tracking-[0.2em] uppercase text-text-dim'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Scroll
        </span>
        <svg
          width='16'
          height='24'
          viewBox='0 0 16 24'
          fill='none'
          className='text-text-dim'
        >
          <path
            d='M8 0L8 20M8 20L1 13M8 20L15 13'
            stroke='currentColor'
            strokeWidth='1.5'
          />
        </svg>
      </div>
    </section>
  );
}
