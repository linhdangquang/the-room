import { useRef } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';

export default function Hero({ isReady }: { isReady: boolean }) {
  const containerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const nameTopRef = useRef<HTMLDivElement>(null);
  const nameBottomRef = useRef<HTMLDivElement>(null);
  const nameItalicRef = useRef<HTMLDivElement>(null);
  const dingbatRef = useRef<HTMLSpanElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const pullRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Set initial states immediately (before preloader finishes)
      if (nameTopRef.current) {
        const chars = nameTopRef.current.querySelectorAll('.char');
        gsap.set(chars, { yPercent: 120, rotateX: -40, opacity: 0 });
      }
      if (nameBottomRef.current) {
        const chars = nameBottomRef.current.querySelectorAll('.char');
        gsap.set(chars, { yPercent: 120, rotateX: -40, opacity: 0 });
      }
      if (nameItalicRef.current) {
        const chars = nameItalicRef.current.querySelectorAll('.char');
        gsap.set(chars, { yPercent: 120, rotateX: -40, opacity: 0 });
      }
      gsap.set(roleRef.current, { y: -20, opacity: 0 });
      gsap.set(lineRef.current, { scaleX: 0 });
      gsap.set(taglineRef.current, { y: 30, opacity: 0 });
      gsap.set(pullRef.current, { y: 30, opacity: 0 });
      gsap.set(scrollIndicatorRef.current, { opacity: 0, y: -10 });
      gsap.set(stampRef.current, {
        scale: 1.4,
        rotate: -20,
        opacity: 0,
        transformOrigin: 'center center',
      });
      gsap.set(dingbatRef.current, { scale: 0, opacity: 0 });

      if (!isReady) return;

      const tl = gsap.timeline({ delay: 0.2 });

      // Nameplate row fade in
      tl.to(roleRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
      });

      // Split text reveals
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
      if (nameItalicRef.current) {
        const chars = nameItalicRef.current.querySelectorAll('.char');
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

      // Dingbat pops in at the end of the name
      tl.to(
        dingbatRef.current,
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: 'back.out(2.5)',
        },
        '-=0.3',
      );

      // Release the clip so descenders render fully
      tl.call(() => {
        [nameTopRef, nameBottomRef, nameItalicRef].forEach((ref) => {
          if (ref.current) ref.current.style.overflow = 'visible';
        });
      });

      // Rubber stamp slams in
      tl.to(
        stampRef.current,
        {
          scale: 1,
          rotate: -6,
          opacity: 1,
          duration: 0.7,
          ease: 'back.out(1.7)',
        },
        '-=0.2',
      );

      // Rule draws
      tl.to(
        lineRef.current,
        {
          scaleX: 1,
          duration: 1,
          ease: 'power4.inOut',
        },
        '-=0.5',
      );

      // Footnote + pull quote fade up
      tl.to(
        taglineRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        },
        '-=0.6',
      );
      tl.to(
        pullRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
        },
        '-=0.5',
      );

      // Masthead scroll cue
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

      // Print exit — the page recedes as you scroll on
      gsap.to(innerRef.current, {
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom 15%',
          scrub: 1,
        },
        scale: 0.94,
        yPercent: 6,
        opacity: 0.35,
        ease: 'none',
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

  const nameSize =
    'text-[clamp(3.5rem,14vw,5.5rem)] md:text-[11vw] lg:text-[clamp(6rem,10vw,9rem)] leading-[0.92] tracking-[-0.02em]';

  return (
    <section
      ref={containerRef}
      id='hero'
      className='relative min-h-dvh flex flex-col overflow-hidden px-6 md:px-12 lg:px-24 pt-24 md:pt-28 pb-8'
    >
      {/* Paper grid + single accent glow + print crop marks */}
      <div className='editorial-grid' />
      <div className='accent-glow' />
      <div className='crop-marks' />

      <div ref={innerRef} className='flex flex-1 flex-col justify-between'>
        {/* Nameplate row */}
        <div
          ref={roleRef}
          className='flex items-center gap-3 md:gap-4 text-[10px] uppercase tracking-[0.25em] text-text-muted'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          <span className='w-2 h-2 bg-accent' />
          <span className='whitespace-nowrap'>Linh Dang Quang</span>
          <span className='flex-1 h-px bg-border hidden sm:block' />
          <span className='hidden md:inline whitespace-nowrap text-text-dim'>
            Portfolio — Vol. 2026
          </span>
          <span className='flex items-center gap-2 whitespace-nowrap'>
            <span className='relative flex h-1.5 w-1.5'>
              <span className='absolute inline-flex h-full w-full animate-ping bg-accent opacity-50' />
              <span className='relative inline-flex h-1.5 w-1.5 bg-accent' />
            </span>
            <span className='hidden lg:inline'>Available for work</span>
          </span>
        </div>

        {/* Name + rubber stamp */}
        <div className='relative mt-10 md:mt-12'>
          {/* Stamp */}
          <div
            ref={stampRef}
            className='stamp absolute -right-2 md:right-8 top-0 md:-top-8 z-10'
            style={{ maxWidth: '150px' }}
          >
            <span className='stamp-star'>★</span>
            Available
            <br />
            for new work
            <br />
            <span className='opacity-60'>— Hanoi, VN —</span>
            <br />
            Est. 2022
          </div>

          <div ref={nameTopRef} className='overflow-hidden'>
            <h1
              className={`display ${nameSize}`}
              style={{ fontWeight: 460, color: 'var(--color-text)' }}
            >
              {splitChars('Linh')}
            </h1>
          </div>
          <div ref={nameBottomRef} className='overflow-hidden'>
            <h1
              className={`display ${nameSize}`}
              style={{ fontWeight: 460, color: 'var(--color-text)' }}
            >
              {splitChars('Dang')}
            </h1>
          </div>
          <div ref={nameItalicRef} className='overflow-hidden'>
            <h1
              className={nameSize}
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontWeight: 400,
                color: 'var(--color-accent)',
              }}
            >
              {splitChars('Quang')}
              {/* Print dingbat */}
              <span
                ref={dingbatRef}
                className='inline-block ml-[0.08em]'
                style={{
                  width: '0.11em',
                  height: '0.11em',
                  backgroundColor: 'var(--color-accent)',
                  verticalAlign: '0.06em',
                }}
              />
            </h1>
          </div>
        </div>

        {/* Footnote row */}
        <div className='mt-10'>
          <div ref={lineRef} className='h-px origin-left bg-border' />
          <div className='pt-4 grid md:grid-cols-2 gap-5 md:gap-10 items-end'>
            <div
              ref={pullRef}
              className='text-lg md:text-2xl leading-snug'
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                color: 'var(--color-text-muted)',
              }}
            >
              “Web &amp; mobile software for the people who run
              enterprise.”
            </div>
            <div ref={taglineRef} className='flex items-baseline gap-4'>
              <span
                className='text-xs'
                style={{
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-accent)',
                }}
              >
                (01)
              </span>
              <p className='text-sm md:text-base text-text-muted leading-relaxed max-w-md'>
                Software developer building web and mobile products for
                enterprise — ERP, warehouse, and SharePoint systems.
              </p>
            </div>
          </div>
        </div>

        {/* Masthead */}
        <div className='mt-8'>
          <div className='pt-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-4'>
            <span
              className='text-[10px] uppercase tracking-[0.2em] text-text-dim'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              Hanoi, Vietnam
            </span>
            <a
              href='mailto:dangquanglinh48@gmail.com'
              className='text-[10px] uppercase tracking-[0.2em] text-text-muted hover:text-accent transition-colors duration-300'
              style={{ fontFamily: 'var(--font-mono)' }}
              data-cursor-hover
            >
              dangquanglinh48@gmail.com
            </a>
            <div className='flex items-center justify-end'>
              <div
                ref={scrollIndicatorRef}
                className='flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-text-muted'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                More on next page
                <svg width='12' height='18' viewBox='0 0 12 18' fill='none'>
                  <path
                    d='M6 0L6 15M6 15L1 10M6 15L11 10'
                    stroke='currentColor'
                    strokeWidth='1.5'
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
