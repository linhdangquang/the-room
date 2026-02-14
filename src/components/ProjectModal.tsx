import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import MagneticButton from './MagneticButton';

interface Project {
  slug: string;
  title: string;
  description: string;
  image: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  year: number;
  color: string;
  body: string;
}

export default function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lock body scroll
    document.body.style.overflow = 'hidden';

    const tl = gsap.timeline();

    tl.from(overlayRef.current, {
      opacity: 0,
      duration: 0.4,
      ease: 'power2.out',
    });

    tl.from(
      contentRef.current,
      {
        y: '100%',
        duration: 0.6,
        ease: 'power4.out',
      },
      '-=0.2',
    );

    tl.from(
      innerRef.current?.children || [],
      {
        y: 40,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power3.out',
      },
      '-=0.3',
    );

    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleClose = () => {
    const tl = gsap.timeline({
      onComplete: onClose,
    });

    tl.to(innerRef.current?.children || [], {
      y: 20,
      opacity: 0,
      duration: 0.3,
      stagger: 0.04,
      ease: 'power2.in',
    });

    tl.to(
      contentRef.current,
      {
        y: '100%',
        duration: 0.5,
        ease: 'power3.in',
      },
      '-=0.1',
    );

    tl.to(
      overlayRef.current,
      {
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
      },
      '-=0.3',
    );
  };

  // ESC key close
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className='fixed inset-0 z-9000'>
      {/* Backdrop */}
      <div
        ref={overlayRef}
        className='absolute inset-0 bg-black/80 backdrop-blur-sm'
        onClick={handleClose}
      />

      {/* Modal content */}
      <div
        ref={contentRef}
        data-lenis-prevent
        className='absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto rounded-t-2xl'
        style={{ backgroundColor: 'var(--color-bg-secondary)' }}
      >
        {/* Close button */}
        <div className='sticky top-0 z-10 flex justify-between items-center px-6 md:px-12 py-4 border-b border-border bg-bg-secondary/90 backdrop-blur-md'>
          <span
            className='text-xs tracking-[0.3em] uppercase text-text-dim'
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Project Details
          </span>
          <button
            onClick={handleClose}
            className='w-10 h-10 flex items-center justify-center rounded-full border border-border hover:border-accent hover:text-accent transition-all duration-300'
            data-cursor-hover
          >
            <svg width='14' height='14' viewBox='0 0 14 14' fill='none'>
              <path
                d='M1 1L13 13M13 1L1 13'
                stroke='currentColor'
                strokeWidth='1.5'
              />
            </svg>
          </button>
        </div>

        <div ref={innerRef} className='px-6 md:px-12 lg:px-24 py-8 md:py-12'>
          {/* Project header */}
          <div className='mb-8'>
            <div className='flex items-center gap-3 mb-4'>
              <span
                className='text-sm text-text-dim'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {project.year}
              </span>
              <div className='w-1 h-1 rounded-full bg-text-dim' />
              <div className='flex items-center gap-2 flex-wrap'>
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className='text-[10px] tracking-wider uppercase px-2 py-1 rounded-full border border-border text-text-dim'
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <h2
              className='text-4xl md:text-6xl lg:text-7xl font-bold mb-4'
              style={{
                fontFamily: 'var(--font-display)',
                color: project.color,
              }}
            >
              {project.title}
            </h2>

            <p className='text-lg text-text-muted max-w-2xl leading-relaxed'>
              {project.description}
            </p>
          </div>

          {/* Project image placeholder */}
          <div
            className='w-full aspect-video rounded-xl mb-12 overflow-hidden flex items-center justify-center'
            style={{
              background: `linear-gradient(135deg, ${project.color}15, var(--color-bg-tertiary))`,
              border: `1px solid ${project.color}22`,
            }}
          >
            <div className='text-center'>
              <div
                className='text-8xl font-bold mb-2'
                style={{
                  fontFamily: 'var(--font-display)',
                  color: project.color,
                  opacity: 0.3,
                }}
              >
                {project.title.charAt(0)}
              </div>
              <span
                className='text-xs text-text-dim tracking-widest uppercase'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {project.title}
              </span>
            </div>
          </div>

          {/* Project body content */}
          <div
            className='prose prose-invert prose-sm md:prose-base max-w-3xl
              prose-headings:font-bold prose-headings:tracking-tight
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:text-text
              prose-p:text-text-muted prose-p:leading-relaxed
              prose-li:text-text-muted
              prose-strong:text-text prose-strong:font-semibold
              prose-a:text-accent prose-a:no-underline hover:prose-a:underline'
            style={{ fontFamily: 'var(--font-body)' }}
            dangerouslySetInnerHTML={{ __html: project.body }}
          />

          {/* Action buttons */}
          <div className='flex items-center gap-4 mt-12 pb-8'>
            {project.liveUrl && (
              <MagneticButton
                as='a'
                href={project.liveUrl}
                target='_blank'
                className='inline-flex items-center gap-2 px-6 py-3 bg-accent text-bg rounded-full text-sm font-medium hover:bg-accent-hover transition-colors duration-300'
              >
                <span>View Live</span>
                <svg width='14' height='14' viewBox='0 0 14 14' fill='none'>
                  <path
                    d='M3 11L11 3M11 3H5M11 3V9'
                    stroke='currentColor'
                    strokeWidth='1.5'
                  />
                </svg>
              </MagneticButton>
            )}
            {project.githubUrl && (
              <MagneticButton
                as='a'
                href={project.githubUrl}
                target='_blank'
                className='inline-flex items-center gap-2 px-6 py-3 border border-border rounded-full text-sm text-text-muted hover:border-accent hover:text-accent transition-all duration-300'
              >
                <span>Source Code</span>
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <path d='M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z' />
                </svg>
              </MagneticButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
