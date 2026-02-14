import { useRef } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';

interface ExperienceEntry {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  location?: string;
  body: string;
}

function formatDate(dateStr: string): string {
  if (dateStr.toLowerCase() === 'present') return 'Present';
  const [year, month] = dateStr.split('-');
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${months[parseInt(month) - 1]} ${year}`;
}

export default function Experience({
  entries,
}: {
  entries: ExperienceEntry[];
}) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Section heading
      const heading = sectionRef.current?.querySelector('.section-heading');
      if (heading) {
        gsap.from(heading, {
          scrollTrigger: {
            trigger: heading,
            start: 'top 85%',
          },
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
        });
      }

      // Timeline items
      const items = sectionRef.current?.querySelectorAll('.timeline-item');
      items?.forEach((item, i) => {
        gsap.from(item, {
          scrollTrigger: {
            trigger: item,
            start: 'top 85%',
          },
          y: 50,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.15,
          ease: 'power3.out',
        });
      });

      // Timeline line draw
      const line = sectionRef.current?.querySelector('.timeline-line');
      if (line) {
        gsap.from(line, {
          scrollTrigger: {
            trigger: line,
            start: 'top 80%',
            end: 'bottom 20%',
            scrub: 1,
          },
          scaleY: 0,
          transformOrigin: 'top center',
        });
      }
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id='experience'
      className='py-24 md:py-40 px-6 md:px-12 lg:px-24'
    >
      {/* Section label */}
      <div className='flex items-center gap-4 mb-16'>
        <span
          className='text-xs tracking-[0.3em] uppercase text-accent'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          03
        </span>
        <div className='h-px w-12 bg-accent' />
        <span
          className='text-xs tracking-[0.3em] uppercase text-text-muted'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Experience
        </span>
      </div>

      {/* Section heading */}
      <h2
        className='section-heading text-3xl md:text-5xl lg:text-6xl font-bold mb-16'
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Where I've <span className='text-accent'>Worked</span>
      </h2>

      {/* Timeline */}
      <div className='relative max-w-4xl mx-auto'>
        {/* Vertical line */}
        <div className='timeline-line absolute left-0 md:left-8 top-0 bottom-0 w-px bg-border' />

        {entries.map((entry, i) => (
          <div
            key={i}
            className='timeline-item relative pl-8 md:pl-24 pb-16 last:pb-0'
          >
            {/* Timeline dot */}
            <div className='absolute left-0 md:left-8 top-1 w-2.5 h-2.5 rounded-full border-2 border-accent bg-bg -translate-x-[calc(50%-0.5px)]' />

            {/* Date range */}
            <div
              className='text-xs tracking-wider uppercase text-text-dim mb-3'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {formatDate(entry.startDate)} — {formatDate(entry.endDate)}
              {entry.location && (
                <span className='ml-3 text-text-dim/60'>
                  / {entry.location}
                </span>
              )}
            </div>

            {/* Company & Role */}
            <h3
              className='text-xl md:text-2xl font-bold mb-1'
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {entry.company}
            </h3>
            <p
              className='text-sm text-accent mb-4'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {entry.role}
            </p>

            {/* Description */}
            <div
              className='text-sm text-text-muted leading-relaxed space-y-1.5
                prose prose-invert prose-sm prose-li:text-text-muted prose-li:marker:text-accent/50 max-w-none'
              dangerouslySetInnerHTML={{ __html: entry.body }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
