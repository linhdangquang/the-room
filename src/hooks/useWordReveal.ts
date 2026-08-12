import type { RefObject } from 'react';
import { gsap, useGSAP } from './useGSAP';

export function useWordReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      scope.current?.querySelectorAll('.wm').forEach((el) => {
        const words = el.querySelectorAll('.wm-word');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.06,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          },
        );
      });
    },
    { scope },
  );
}
