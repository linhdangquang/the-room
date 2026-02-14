import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [hoverText, setHoverText] = useState('');
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Only on desktop
    if (window.matchMedia('(pointer: coarse)').matches) return;

    document.documentElement.classList.add('has-custom-cursor');

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      if (!isVisible) setIsVisible(true);

      // Dot follows immediately
      gsap.to(dotRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1,
        ease: 'power2.out',
      });

      // Ring follows with delay
      gsap.to(ringRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.5,
        ease: 'power3.out',
      });
    };

    const onMouseEnter = () => setIsVisible(true);
    const onMouseLeave = () => setIsVisible(false);

    // Detect hoverable elements
    const onElementEnter = (e: Event) => {
      setIsHovering(true);
      const target = e.target as HTMLElement;
      const cursorText = target.getAttribute('data-cursor-text');
      if (cursorText) setHoverText(cursorText);
    };

    const onElementLeave = () => {
      setIsHovering(false);
      setHoverText('');
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseenter', onMouseEnter);
    document.addEventListener('mouseleave', onMouseLeave);

    // Attach hover events to interactive elements
    const interactiveSelector =
      'a, button, [data-cursor-hover], input, textarea, [role="button"]';
    const attachHoverListeners = () => {
      document.querySelectorAll(interactiveSelector).forEach((el) => {
        el.addEventListener('mouseenter', onElementEnter);
        el.addEventListener('mouseleave', onElementLeave);
      });
    };

    attachHoverListeners();

    // MutationObserver to handle dynamically added elements
    const observer = new MutationObserver(attachHoverListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.classList.remove('has-custom-cursor');
      observer.disconnect();
    };
  }, [isVisible]);

  // Animate ring scale on hover
  useEffect(() => {
    if (!ringRef.current) return;

    const styles = getComputedStyle(document.documentElement);
    const accentColor = styles.getPropertyValue('--color-accent').trim();
    const ringColor = styles.getPropertyValue('--color-cursor-ring').trim();

    gsap.to(ringRef.current, {
      scale: isHovering ? 2.5 : 1,
      borderColor: isHovering ? accentColor : ringColor,
      duration: 0.4,
      ease: 'power3.out',
    });

    gsap.to(dotRef.current, {
      scale: isHovering ? 0 : 1,
      duration: 0.3,
      ease: 'power3.out',
    });
  }, [isHovering]);

  // Don't render on touch devices
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches
  ) {
    return null;
  }

  return (
    <>
      {/* Dot */}
      <div
        ref={dotRef}
        className='fixed top-0 left-0 pointer-events-none z-10000 mix-blend-difference'
        style={{
          width: 8,
          height: 8,
          marginLeft: -4,
          marginTop: -4,
          borderRadius: '50%',
          backgroundColor: 'var(--color-cursor-dot)',
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />
      {/* Ring */}
      <div
        ref={ringRef}
        className='fixed top-0 left-0 pointer-events-none z-10000 flex items-center justify-center'
        style={{
          width: 36,
          height: 36,
          marginLeft: -18,
          marginTop: -18,
          borderRadius: '50%',
          border: '1px solid var(--color-cursor-ring)',
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      >
        {hoverText && (
          <span
            className='text-[10px] font-mono text-text uppercase tracking-wider whitespace-nowrap'
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {hoverText}
          </span>
        )}
      </div>
    </>
  );
}
