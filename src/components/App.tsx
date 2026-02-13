import { useEffect, useCallback, useState } from 'react';
import { useLenis } from '../hooks/useLenis';
import CustomCursor from './CustomCursor';
import Preloader from './Preloader';
import Navbar from './Navbar';
import Hero from './Hero';
import About from './About';
import Projects from './Projects';
import Experience from './Experience';
import Contact from './Contact';

interface Props {
  projects: Array<{
    slug: string;
    title: string;
    description: string;
    image: string;
    tags: string[];
    liveUrl?: string;
    githubUrl?: string;
    year: number;
    featured: boolean;
    color: string;
    body: string;
  }>;
  experience: Array<{
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    location?: string;
    body: string;
  }>;
}

export default function App({ projects, experience }: Props) {
  const [isPreloaderDone, setIsPreloaderDone] = useState(false);
  useLenis();

  const handlePreloaderComplete = useCallback(() => {
    setIsPreloaderDone(true);
  }, []);

  // Gradient glow effect following mouse
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <>
      <CustomCursor />
      <Preloader onComplete={handlePreloaderComplete} />
      <Navbar />

      <main>
        <Hero isReady={isPreloaderDone} />

        <div className="section-divider mx-6 md:mx-12 lg:mx-24" />
        <About />

        <div className="section-divider mx-6 md:mx-12 lg:mx-24" />
        <Projects projects={projects} />

        <div className="section-divider mx-6 md:mx-12 lg:mx-24" />
        <Experience entries={experience} />

        <div className="section-divider mx-6 md:mx-12 lg:mx-24" />
        <Contact />
      </main>
    </>
  );
}
