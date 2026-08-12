import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { getLenis } from '../hooks/useLenis';
import MagneticButton from './MagneticButton';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const menuRef = useRef<HTMLDivElement>(null);
  const menuItemsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const navLinksRef = useRef<HTMLDivElement>(null);

  // Detect scroll
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Hide on scroll down, reveal on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (!navRef.current) return;
      if (y > lastY && y > 140) {
        gsap.to(navRef.current, {
          yPercent: -120,
          duration: 0.4,
          ease: 'power2.out',
        });
      } else {
        gsap.to(navRef.current, {
          yPercent: 0,
          duration: 0.4,
          ease: 'power2.out',
        });
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Detect active section using IntersectionObserver
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.querySelector(item.href));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            setActiveSection(`#${entry.target.id}`);
          }
        });
      },
      { threshold: [0.3, 0.5, 0.7], rootMargin: '-20% 0px -50% 0px' },
    );

    sections.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  // Animate indicator position
  useEffect(() => {
    if (!indicatorRef.current || !navLinksRef.current || !activeSection) return;

    const activeLink = navLinksRef.current.querySelector(
      `[href="${activeSection}"]`,
    ) as HTMLElement;
    if (activeLink) {
      const linkRect = activeLink.getBoundingClientRect();
      const navRect = navLinksRef.current.getBoundingClientRect();

      gsap.to(indicatorRef.current, {
        x: linkRect.left - navRect.left + linkRect.width / 2 - 2,
        opacity: 1,
        duration: 0.4,
        ease: 'power3.out',
      });
    }
  }, [activeSection]);

  // Menu animation
  useEffect(() => {
    if (!menuRef.current || !menuItemsRef.current) return;

    // Ensure items are visible by default
    gsap.set(menuItemsRef.current.children, { opacity: 1, y: 0 });

    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
      // Small entrance animation
      gsap.from(menuItemsRef.current.children, {
        y: 30,
        opacity: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: 'power3.out',
        delay: 0.1,
      });
    } else {
      document.body.style.overflow = '';
    }
  }, [isMenuOpen]);

  const handleNavClick = (href: string) => {
    setIsMenuOpen(false);
    setTimeout(() => {
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(href, {
          offset: -100, // Offset for navbar height
          duration: 1.5,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        // Fallback if Lenis not initialized
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 300);
  };

  return (
    <>
      {/* Sticky navbar */}
      <nav
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-8000 transition-[padding,background-color,backdrop-filter] duration-500 ${
          isScrolled
            ? 'py-3 bg-bg/80 backdrop-blur-lg border-b border-border/50'
            : 'py-6 bg-transparent border-b border-transparent'
        }`}
      >
        <div className='flex items-center justify-between px-6 md:px-12 lg:px-24'>
          {/* Logo */}
          <MagneticButton
            as='a'
            href='#hero'
            className='text-lg tracking-tight'
            strength={0.3}
          >
            <span
              className='text-text'
              style={{ fontFamily: 'var(--font-display)', fontWeight: 500 }}
            >
              Linh<span className='text-accent'>.</span>
            </span>
            <span
              className='text-text-dim ml-2 hidden md:inline'
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.15em',
              }}
            >
              / DEV
            </span>
          </MagneticButton>

          {/* Desktop nav links */}
          <div
            ref={navLinksRef}
            className='hidden md:flex items-center gap-1 relative'
          >
            {NAV_ITEMS.map((item, i) => (
              <MagneticButton
                key={item.label}
                as='a'
                href={item.href}
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`px-3 py-1.5 text-[10px] tracking-[0.22em] uppercase transition-all duration-300 ${
                  activeSection === item.href
                    ? 'bg-accent text-bg'
                    : 'text-text-muted hover:text-accent'
                }`}
                strength={0.4}
              >
                <span style={{ fontFamily: 'var(--font-mono)' }}>
                  <span className={activeSection === item.href ? 'text-bg' : 'text-accent'}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className='mx-1.5 opacity-40'>/</span>
                  {item.label}
                </span>
              </MagneticButton>
            ))}
            {/* Active indicator square */}
            <div
              ref={indicatorRef}
              className='absolute -bottom-[9px] w-1 h-1 bg-accent opacity-0'
              style={{ transform: 'translateX(0)' }}
            />
          </div>

          {/* Theme toggle + Hamburger */}
          <div className='flex items-center gap-3'>
            <ThemeToggle />

            {/* Hamburger - mobile */}
            <button
              className='md:hidden relative w-8 h-8 flex flex-col items-center justify-center gap-1.5'
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              data-cursor-hover
            >
            <span
              className={`w-6 h-[1.5px] bg-text transition-all duration-300 ${
                isMenuOpen ? 'rotate-45 translate-y-[4.5px]' : ''
              }`}
            />
            <span
              className={`w-6 h-[1.5px] bg-text transition-all duration-300 ${
                isMenuOpen ? '-rotate-45 -translate-y-[4.5px]' : ''
              }`}
            />
            </button>
          </div>
        </div>
      </nav>

      {/* Full-screen mobile menu */}
      <div
        ref={menuRef}
        className={`fixed inset-0 z-7999 flex items-center justify-center md:hidden transition-opacity duration-300 ${
          isMenuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        style={{
          backgroundColor: 'var(--color-bg)',
        }}
      >
        <div ref={menuItemsRef} className='flex flex-col items-center gap-10'>
          {NAV_ITEMS.map((item, i) => (
            <button
              key={item.label}
              onClick={() => handleNavClick(item.href)}
              className={`display text-5xl transition-colors duration-300 flex items-center gap-5 ${
                activeSection === item.href
                  ? 'text-accent'
                  : 'text-text hover:text-accent'
              }`}
              style={{ fontWeight: 400 }}
            >
              <span
                className='text-xs'
                style={{
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-accent)',
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              {item.label}
            </button>
          ))}
          <div
            className='mt-6 text-[9px] uppercase tracking-[0.35em] text-text-dim'
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Portfolio — Vol. 2026
          </div>
        </div>
      </div>
    </>
  );
}
