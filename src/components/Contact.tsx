import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';
import MagneticButton from './MagneticButton';
import { wmWords } from './WmWords';

const SOCIALS = [
  { name: 'GitHub', url: 'https://github.com/linhdangquang', icon: 'GH' },
  {
    name: 'LinkedIn',
    url: 'https://linkedin.com/in/linhdangquang',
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
      {/* Running head */}
      <div className='running-head'>No. 04 — Correspondence</div>

      {/* Section label */}
      <div className='section-label mb-16 reveal-up'>
        <span className='index'>(04)</span>
        <span className='label'>Contact</span>
        <span className='rule' />
      </div>

      {/* Availability status */}
      <div className='reveal-up mb-8 flex items-center gap-3'>
        <span className='relative flex h-2 w-2'>
          <span className='absolute inline-flex h-full w-full animate-ping bg-accent opacity-50' />
          <span className='relative inline-flex h-2 w-2 bg-accent' />
        </span>
        <span
          className='text-[11px] uppercase tracking-[0.25em] text-text-muted'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Available for new opportunities
        </span>
      </div>

      {/* Big CTA heading */}
      <div className='reveal-up mb-12'>
        <h2 className='wm display text-5xl md:text-7xl lg:text-[7rem] font-light leading-[1.04] tracking-[-0.01em]'>
          <span className='wm-line'>{wmWords("Let's work")}</span>
          <span className='wm-line'>
            <span className='wm-word'>
              <span className='serif-it'>together</span>
            </span>
            <span className='wm-word'>.</span>
          </span>
        </h2>
      </div>

      {/* Description */}
      <p className='reveal-up text-text-muted max-w-lg text-base md:text-lg leading-relaxed mb-12'>
        Got a project in mind? I'm always open to discussing new opportunities,
        creative ideas, or just having a chat about technology.
      </p>

      {/* Email CTA */}
      <div className='reveal-up mb-16'>
        <MagneticButton
          as='a'
          href='mailto:dangquanglinh48@gmail.com'
          className='group inline-flex items-center gap-4 text-xl md:text-3xl font-medium text-text hover:text-accent transition-colors duration-500'
          strength={0.2}
          data-cursor-text='Mail'
        >
          <span className='underline-sweep pb-1'>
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

      {/* Classifieds block */}
      <div className='reveal-up mb-16 border border-border max-w-xl relative'>
        <div className='flex items-center justify-between px-5 py-3 bg-accent text-bg'>
          <span
            className='text-[9px] uppercase tracking-[0.3em]'
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Correspondence
          </span>
          <span
            className='text-[9px] uppercase tracking-[0.2em]'
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Inquiries welcome
          </span>
        </div>
        <div className='relative px-5 py-4'>
          <div
            className='stamp absolute -top-3 -right-3 text-[7px] py-1! px-2! z-10'
            style={{ rotate: '6deg' }}
          >
            ★ Open
          </div>
          <div className='classified-row'>
            <span
              className='text-[10px] uppercase tracking-[0.25em] text-text-dim'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              Email
            </span>
            <a
              href='mailto:dangquanglinh48@gmail.com'
              className='text-[13px] text-text hover:text-accent transition-colors duration-300'
              style={{ fontFamily: 'var(--font-mono)' }}
              data-cursor-hover
            >
              dangquanglinh48@gmail.com
            </a>
          </div>
          <div className='classified-row'>
            <span
              className='text-[10px] uppercase tracking-[0.25em] text-text-dim'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              Phone
            </span>
            <a
              href='tel:+84387708931'
              className='text-[13px] text-text hover:text-accent transition-colors duration-300 tabular-nums'
              style={{ fontFamily: 'var(--font-mono)' }}
              data-cursor-hover
            >
              (+84) 387-708-931
            </a>
          </div>
          {SOCIALS.map((social) => (
            <div key={social.name} className='classified-row'>
              <span
                className='text-[10px] uppercase tracking-[0.25em] text-text-dim'
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {social.name}
              </span>
              <a
                href={social.url}
                target='_blank'
                rel='noreferrer'
                className='text-[13px] text-text hover:text-accent transition-colors duration-300'
                style={{ fontFamily: 'var(--font-mono)' }}
                data-cursor-hover
              >
                [{social.url.replace('https://', '')}]
              </a>
            </div>
          ))}
          <div className='classified-row'>
            <span
              className='text-[10px] uppercase tracking-[0.25em] text-text-dim'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              Status
            </span>
            <span
              className='text-[13px] text-text flex items-center gap-2.5'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <span className='relative flex h-1.5 w-1.5'>
                <span className='absolute inline-flex h-full w-full animate-ping bg-accent opacity-50' />
                <span className='relative inline-flex h-1.5 w-1.5 bg-accent' />
              </span>
              Available — Hanoi, VN
            </span>
          </div>
        </div>
      </div>

      {/* Colophon */}
      <div className='reveal-up mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-start md:items-center justify-between gap-3'>
        <span
          className='text-[10px] text-text-dim'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          &copy; {new Date().getFullYear()} Linh Dang Quang — Hanoi, Vietnam
        </span>
        <span
          className='text-[10px] text-text-dim'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Set in Fraunces &amp; Inter · Printed with Astro + GSAP
        </span>
        <span
          className='text-[10px] text-text-dim tracking-[0.2em] uppercase'
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Local time — {time}
        </span>
      </div>
    </section>
  );
}
