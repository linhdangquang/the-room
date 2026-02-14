import { useRef } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';

const TECH_STACK = [
  'JavaScript',
  'TypeScript',
  'Dart',
  'React',
  'Flutter',
  'Next.js',
  'Spring Boot',
  'SPFx',
  'Tailwind CSS',
  'Ant Design',
  'MUI',
  'Bootstrap',
  'Git',
  'Docker',
  'CI/CD',
  'RESTful APIs',
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const textRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const imageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Heading reveal
      gsap.from(headingRef.current, {
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      });

      // Paragraphs stagger reveal
      textRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
          y: 40,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.15,
          ease: 'power3.out',
        });
      });

      // Image reveal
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
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id='about'
      className='py-24 md:py-40 px-6 md:px-12 lg:px-24'
    >
      {/* Section label */}
      <div className='flex items-center gap-4 mb-16'>
        <span
          className='text-xs tracking-[0.3em] uppercase text-accent'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          01
        </span>
        <div className='h-px w-12 bg-accent' />
        <span
          className='text-xs tracking-[0.3em] uppercase text-text-muted'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          About
        </span>
      </div>

      {/* Content grid */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16'>
        {/* Text side */}
        <div className='lg:col-span-7'>
          <h2
            ref={headingRef}
            className='text-3xl md:text-5xl lg:text-6xl font-bold leading-tight mb-8'
            style={{ fontFamily: 'var(--font-display)' }}
          >
            I craft digital
            <br />
            experiences that
            <br />
            <span className='text-accent'>matter</span>.
          </h2>

          <div className='space-y-5 max-w-xl'>
            <p
              ref={(el) => {
                textRefs.current[0] = el;
              }}
              className='text-text-muted leading-relaxed'
            >
              I'm a software developer with 3+ years of experience building web
              and mobile applications. Graduated from FPT Polytechnic College in
              Web Development, I specialize in React, Flutter, and SharePoint
              solutions.
            </p>
            <p
              ref={(el) => {
                textRefs.current[1] = el;
              }}
              className='text-text-muted leading-relaxed'
            >
              My work spans enterprise ERP systems, warehouse management
              platforms, and cross-platform mobile apps. I thrive in Agile
              environments and care deeply about clean code, performance, and
              user experience.
            </p>
            <p
              ref={(el) => {
                textRefs.current[2] = el;
              }}
              className='text-text-muted leading-relaxed'
            >
              I'm adaptable in adopting new technologies and experienced in
              collaborating with cross-functional teams to deliver efficient,
              scalable solutions. TOEIC 825 certified.
            </p>
          </div>
        </div>

        {/* Image side */}
        <div className='lg:col-span-5 flex items-start justify-center'>
          <div
            ref={imageRef}
            className='relative w-full max-w-sm aspect-3/4 rounded-lg overflow-hidden'
            style={{ clipPath: 'inset(0 0 0 0)' }}
          >
            {/* Placeholder gradient for profile image */}
            <div className='absolute inset-0 bg-linear-to-br from-bg-tertiary to-bg-secondary flex items-center justify-center'>
              <div className='text-center'>
                <div
                  className='text-6xl font-bold text-accent mb-2'
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  LDQ
                </div>
                <span
                  className='text-xs text-text-dim tracking-widest uppercase'
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {/* Your photo here */}
                </span>
              </div>
            </div>
            {/* Green accent border */}
            <div className='absolute inset-0 border border-border rounded-lg' />
            <div className='absolute bottom-0 left-0 w-full h-1 bg-accent' />
          </div>
        </div>
      </div>

      {/* Tech Stack Marquee */}
      <div className='mt-24 overflow-hidden border-t border-b border-border py-6'>
        <div className='animate-marquee flex whitespace-nowrap'>
          {[...TECH_STACK, ...TECH_STACK].map((tech, i) => (
            <span
              key={i}
              className='mx-6 md:mx-10 text-sm md:text-base text-text-muted hover:text-accent transition-colors duration-300 flex items-center gap-2'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <span className='w-1.5 h-1.5 rounded-full bg-accent opacity-50' />
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
