import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';
import MagneticButton from './MagneticButton';

const SOCIALS = [
  { name: 'GitHub', url: 'https://github.com/dangquanglinh', icon: 'GH' },
  {
    name: 'LinkedIn',
    url: 'https://linkedin.com/in/dangquanglinh',
    icon: 'LI',
  },
];

function useCurrentTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => {
      setTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short',
        }),
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);
  return time;
}

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const time = useCurrentTime();

  useGSAP(
    () => {
      const elements = sectionRef.current?.querySelectorAll('.reveal-up');
      elements?.forEach((el, i) => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
          },
          y: 50,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.1,
          ease: 'power3.out',
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id='contact'
      className='py-24 md:py-40 px-6 md:px-12 lg:px-24 relative'
    >
      {/* Section label */}
      <div className='flex items-center gap-4 mb-16 reveal-up'>
        <span
          className='text-xs tracking-[0.3em] uppercase text-accent'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          04
        </span>
        <div className='h-px w-12 bg-accent' />
        <span
          className='text-xs tracking-[0.3em] uppercase text-text-muted'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Contact
        </span>
      </div>

      {/* Big CTA heading */}
      <div className='reveal-up mb-12'>
        <h2
          className='text-4xl md:text-6xl lg:text-8xl font-bold leading-tight'
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Let's work
          <br />
          <span className='text-accent'>together</span>.
        </h2>
      </div>

      {/* Description */}
      <p className='reveal-up text-text-muted max-w-lg text-base md:text-lg leading-relaxed mb-12'>
        Got a project in mind? I'm always open to discussing new opportunities,
        creative ideas, or just having a chat about technology.
      </p>

      {/* Phone */}
      <div className='reveal-up mb-6'>
        <a
          href='tel:+84387708931'
          className='inline-flex items-center gap-3 text-sm text-text-muted hover:text-accent transition-colors duration-300'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          <span className='w-1.5 h-1.5 rounded-full bg-accent' />
          (+84) 387-708-931
        </a>
      </div>

      {/* Email CTA */}
      <div className='reveal-up mb-16'>
        <MagneticButton
          as='a'
          href='mailto:dangquanglinh48@gmail.com'
          className='group inline-flex items-center gap-4 text-xl md:text-3xl font-medium text-text hover:text-accent transition-colors duration-500'
          strength={0.2}
          data-cursor-text='Mail'
        >
          <span className='border-b border-text-dim group-hover:border-accent transition-colors duration-500 pb-1'>
            dangquanglinh48@gmail.com
          </span>
          <svg
            width='24'
            height='24'
            viewBox='0 0 24 24'
            fill='none'
            className='group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-500'
          >
            <path
              d='M7 17L17 7M17 7H7M17 7V17'
              stroke='currentColor'
              strokeWidth='1.5'
            />
          </svg>
        </MagneticButton>
      </div>

      {/* Bottom bar: socials + time */}
      <div className='reveal-up flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pt-8 border-t border-border'>
        {/* Social links */}
        <div className='flex items-center gap-6'>
          {SOCIALS.map((social) => (
            <MagneticButton
              key={social.name}
              as='a'
              href={social.url}
              target='_blank'
              className='text-xs tracking-wider uppercase text-text-dim hover:text-accent transition-colors duration-300'
              strength={0.4}
            >
              <span style={{ fontFamily: 'var(--font-mono)' }}>
                {social.name}
              </span>
            </MagneticButton>
          ))}
        </div>

        {/* Local time */}
        <div
          className='text-xs text-text-dim tracking-wider'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Local time — {time}
        </div>
      </div>

      {/* Footer */}
      <div className='mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 reveal-up'>
        <span
          className='text-xs text-text-dim'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          &copy; {new Date().getFullYear()} Linh Dang Quang. All rights
          reserved.
        </span>
        <span
          className='text-xs text-text-dim'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Crafted with Astro + React + GSAP
        </span>
      </div>
    </section>
  );
}
