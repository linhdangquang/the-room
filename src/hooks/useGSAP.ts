import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

// Register plugins once globally
gsap.registerPlugin(useGSAP, ScrollTrigger);

export { useGSAP, gsap, ScrollTrigger };
