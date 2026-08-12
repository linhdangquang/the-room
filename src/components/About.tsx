import { useRef } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';
import { useWordReveal } from '../hooks/useWordReveal';
import { wmWords } from './WmWords';

const SKILL_GROUPS = [
  {
    name: 'Frontend',
    dingbat: '◆',
    skills: [
      'React',
      'Next.js',
      'TypeScript',
      'JavaScript',
      'Tailwind CSS',
      'Ant Design',
      'MUI',
      'Bootstrap',
    ],
  },
  { name: 'Mobile', dingbat: '■', skills: ['Flutter', 'Dart'] },
  {
    name: 'Backend',
    dingbat: '★',
    skills: ['Java Spring Boot', 'RESTful APIs', 'PostgreSQL'],
  },
  {
    name: 'Platform',
    dingbat: '✳',
    skills: ['SharePoint / SPFx', 'Git', 'Docker', 'CI/CD'],
  },
];

const MARQUEE = [
  'React',
  'Flutter',
  'TypeScript',
  'Java Spring Boot',
  'SPFx',
  'Next.js',
  'Tailwind CSS',
  'Docker',
  'CI/CD',
  'PostgreSQL',
];

const STATS = [
  { value: 3, suffix: '+', label: 'Years of experience' },
  { value: 6, suffix: '', label: 'Products shipped' },
  { value: 35, suffix: '%', label: 'Inventory accuracy gain' },
  { value: 825, suffix: '', label: 'TOEIC score' },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  useWordReveal(sectionRef);

  useGSAP(
    () => {
      // Portrait reveal
      gsap.from(imageRef.current, {
        scrollTrigger: {
          trigger: imageRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        clipPath: 'inset(100% 0 0 0)',
        duration: 1.2,
        ease: 'power4.inOut',
      });

      // Portrait parallax — photo and credentials card drift apart
      const wrap = sectionRef.current?.querySelector('.portrait-wrap');
      const photo = wrap?.querySelector('.portrait-img');
      const card = wrap?.querySelector('.staff-card');
      if (photo) {
        gsap.to(photo, {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }
      if (card) {
        gsap.to(card, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // Stats count-up
      sectionRef.current?.querySelectorAll('.stat-num').forEach((el) => {
        const target = parseFloat(el.getAttribute('data-target') || '0');
        const suffix = el.getAttribute('data-suffix') || '';
        const obj = { v: 0 };
        gsap.fromTo(
          obj,
          { v: 0 },
          {
            v: target,
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              toggleActions: 'play none none none',
            },
            onUpdate: () => {
              el.textContent = `${Math.round(obj.v)}${suffix}`;
            },
          },
        );
      });

      // Cards reveal
      sectionRef.current
        ?.querySelectorAll('.staff-card')
        .forEach((el, i) => {
          gsap.from(el, {
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
            y: 30,
            opacity: 0,
            duration: 0.7,
            delay: i * 0.12,
            ease: 'power3.out',
          });
        });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id='about'
      className='relative py-24 md:py-40 px-6 md:px-12 lg:px-24'
    >
      {/* Running head */}
      <div className='running-head'>No. 01 — Editor's Note</div>

      {/* Section label */}
      <div className='section-label mb-16'>
        <span className='index'>(01)</span>
        <span className='label'>About</span>
        <span className='rule' />
      </div>

      {/* Content grid */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16'>
        {/* Text side */}
        <div className='lg:col-span-7'>
          <h2 className='wm display text-5xl md:text-7xl lg:text-[5.5rem] font-light leading-[1.04] tracking-[-0.01em] mb-10'>
            <span className='wm-line'>{wmWords('Software for')}</span>
            <span className='wm-line'>
              <span className='wm-word'>
                <span className='serif-it'>enterprise</span>
              </span>{' '}
              <span className='wm-word'>that</span>
            </span>
            <span className='wm-line'>{wmWords('works.')}</span>
          </h2>

          {/* Newspaper columns */}
          <div className='paper-columns text-[15px] md:text-base text-text-muted leading-relaxed space-y-5'>
            <p className='dropcap'>
              I'm a software developer with 3+ years of experience building web
              and mobile applications. Graduated from FPT Polytechnic College
              in Web Development, I specialize in React, Flutter, and SharePoint
              solutions.
            </p>
            <p>
              My work spans enterprise ERP systems, warehouse management
              platforms, and cross-platform mobile apps. I thrive in Agile
              environments and care deeply about clean code, performance, and
              user experience.
            </p>
            <p>
              I'm adaptable in adopting new technologies and experienced in
              collaborating with cross-functional teams to deliver efficient,
              scalable solutions. TOEIC 825 certified.
            </p>
          </div>
        </div>

        {/* Staff page side */}
        <div className='lg:col-span-5 flex items-start justify-center lg:justify-end'>
          <div className='portrait-wrap relative w-full max-w-sm'>
            {/* Offset accent frame */}
            <div className='absolute -top-4 -right-4 w-full h-full border border-accent' />
            <div
              ref={imageRef}
              className='relative aspect-[4/5] overflow-hidden bg-bg-tertiary'
              style={{ clipPath: 'inset(0 0 0 0)' }}
            >
              <img
                src='/images/avatar.jpg'
                alt='Profile picture of Linh Dang Quang'
                className='portrait-img w-full h-full object-cover grayscale contrast-105 scale-110'
              />
            </div>
            {/* Plate caption */}
            <div
              className='mt-4 flex items-center justify-between text-[9px] uppercase tracking-[0.25em] text-text-dim'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <span>Linh Dang Quang</span>
              <span>Hanoi &middot; 2026</span>
            </div>

            {/* Credentials card */}
            <div
              className='staff-card absolute -left-4 md:-left-10 -bottom-8 z-10 border border-border bg-bg-secondary px-5 py-4'
              style={{ boxShadow: '0 10px 30px var(--color-shadow)', rotate: '-2deg' }}
            >
              <div
                className='text-[8px] uppercase tracking-[0.3em] text-text-dim mb-1.5'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Staff record
              </div>
              <div
                className='text-xs text-text mb-0.5'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                #001 — Front-end Dev
              </div>
              <div
                className='text-[9px] text-text-dim'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Since 2022 · FPT Poly · TOEIC 825
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats band */}
      <div className='mt-20 grid grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border'>
        {STATS.map((s) => (
          <div key={s.label} className='bg-bg px-6 py-7'>
            <div className='display text-4xl md:text-5xl font-light leading-none'>
              <span
                className='stat-num tabular-nums'
                style={{ color: 'var(--color-accent)' }}
                data-target={s.value}
                data-suffix={s.suffix}
              >
                0{s.suffix}
              </span>
            </div>
            <div
              className='mt-2.5 text-[9px] uppercase tracking-[0.25em] text-text-dim'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Skills index — grouped by discipline */}
      <div className='mt-24'>
        <div
          className='mb-6 text-[10px] uppercase tracking-[0.3em] text-text-dim'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Skills &amp; Tools — the working set
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-px bg-border border border-border'>
          {SKILL_GROUPS.map((group) => (
            <div key={group.name} className='bg-bg'>
              <div className='flex items-center gap-3 px-5 py-3 bg-bg-tertiary'>
                <span
                  className='text-[10px]'
                  style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent)' }}
                >
                  {group.dingbat}
                </span>
                <span
                  className='text-[10px] uppercase tracking-[0.3em] text-text-muted'
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {group.name}
                </span>
                <span className='flex-1 h-px bg-border' />
              </div>
              {group.skills.map((tech, i) => (
                <div
                  key={tech}
                  className='group flex items-baseline gap-5 px-5 py-2.5 transition-colors duration-300 hover:bg-bg-secondary'
                >
                  <span
                    className='text-[9px] text-accent tabular-nums'
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className='text-[13px] text-text-muted group-hover:text-text group-hover:translate-x-1 transition-all duration-300'
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {tech}
                  </span>
                  <span className='ml-auto w-1 h-1 bg-border group-hover:bg-accent transition-colors duration-300' />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Skyline strip */}
      <div className='mt-16 overflow-hidden border-y border-border py-4'>
        <div className='animate-marquee flex whitespace-nowrap'>
          {[...MARQUEE, ...MARQUEE].map((tech, i) => (
            <span
              key={i}
              className='mx-6 md:mx-10 text-xs md:text-sm text-text-muted flex items-center gap-4'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <span className='text-[9px] text-accent'>◆</span>
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
