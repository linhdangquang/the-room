import { useRef } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';
import { useWordReveal } from '../hooks/useWordReveal';
import { wmWords } from './WmWords';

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
      className='relative py-24 md:py-40 px-6 md:px-12 lg:px-24'
    >
      {/* Running head */}
      <div className='running-head'>No. 03 — Work Record</div>

      {/* Section label */}
      <div className='section-label mb-16'>
        <span className='index'>(03)</span>
        <span className='label'>Experience</span>
        <span className='rule' />
      </div>

      {/* Section heading */}
      <h2 className='wm section-heading display text-5xl md:text-7xl lg:text-[5.5rem] font-light leading-[1.04] tracking-[-0.01em] mb-16'>
        <span className='wm-line'>{wmWords("Places I've")}</span>
        <span className='wm-line'>
          <span className='wm-word'>
            <span className='serif-it'>worked</span>
          </span>
        </span>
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
            {/* Timeline tick + ruler mark */}
            <div className='absolute left-0 md:left-8 top-1.5 w-2.5 h-2.5 bg-accent -translate-x-[calc(50%-0.5px)]' />
            <div className='absolute left-[7px] md:left-[31px] top-[11px] w-5 h-px bg-border' />

            {/* Date range — boxed */}
            <div
              className='inline-block border border-border px-2.5 py-1 text-[10px] tracking-[0.2em] uppercase text-text-dim mb-4 tabular-nums'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {formatDate(entry.startDate)} — {formatDate(entry.endDate)}
            </div>
            {entry.location && (
              <span
                className='ml-3 text-[10px] uppercase tracking-[0.2em] text-text-dim/60'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                / {entry.location}
              </span>
            )}

            {/* Company & Role */}
            <h3 className='display text-2xl md:text-3xl font-light mb-2'>
              {entry.company}
            </h3>
            <p
              className='text-base mb-5'
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                color: 'var(--color-accent)',
              }}
            >
              {entry.role}
            </p>

            {/* Description */}
            <div
              className='work-record text-sm text-text-muted leading-relaxed space-y-1.5
                prose prose-sm prose-li:text-text-muted prose-li:marker:text-accent/50 max-w-none'
              dangerouslySetInnerHTML={{ __html: entry.body }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
