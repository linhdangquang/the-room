import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../hooks/useGSAP';
import ProjectMockup from './ProjectMockup';
import ProjectModal from './ProjectModal';
import { useWordReveal } from '../hooks/useWordReveal';
import { wmWords } from './WmWords';

interface Project {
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
}

export default function Projects({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  useWordReveal(sectionRef);

  const featured = projects.filter((p) => p.featured);
  const archives = projects.filter((p) => !p.featured);

  useGSAP(
    () => {
      // Per-panel scrub: art parallax + meta reveal
      if (window.matchMedia('(min-width: 768px)').matches) {
        showcaseRef.current?.querySelectorAll('.showcase-panel').forEach((panel) => {
          const art = panel.querySelector('.showcase-art');
          const meta = panel.querySelector('.showcase-meta');
          const pager = panel.querySelector('.showcase-pager');

          if (art) {
            gsap.fromTo(
              art,
              { yPercent: 10 },
              {
                yPercent: -10,
                ease: 'none',
                scrollTrigger: {
                  trigger: panel,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 1,
                },
              },
            );
          }
          if (meta) {
            gsap.fromTo(
              meta,
              { y: 60, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: panel,
                  start: 'top 65%',
                  end: 'top 30%',
                  scrub: 0.6,
                },
              },
            );
          }
          if (pager) {
            gsap.fromTo(
              pager,
              { opacity: 0 },
              {
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: panel,
                  start: 'top 45%',
                  end: 'top 20%',
                  scrub: 0.6,
                },
              },
            );
          }
        });
      }

      // Archive rows stagger
      const items = sectionRef.current?.querySelectorAll('.archive-item');
      items?.forEach((item, i) => {
        gsap.from(item, {
          scrollTrigger: {
            trigger: item,
            start: 'top 88%',
          },
          y: 40,
          opacity: 0,
          duration: 0.7,
          delay: i * 0.1,
          ease: 'power3.out',
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <>
      <section
        ref={sectionRef}
        id='projects'
        className='relative pt-24 md:pt-40 pb-0 px-6 md:px-12 lg:px-24'
      >
        {/* Running head */}
        <div className='running-head'>No. 02 — Case Files</div>

        {/* Section label */}
        <div className='section-label mb-16'>
          <span className='index'>(02)</span>
          <span className='label'>Projects</span>
          <span className='rule' />
        </div>

        {/* Section heading */}
        <h2 className='wm display text-5xl md:text-7xl lg:text-[5.5rem] font-light leading-[1.04] tracking-[-0.01em] mb-20'>
          <span className='wm-line'>{wmWords("Things I've")}</span>
          <span className='wm-line'>
            <span className='wm-word'>
              <span className='serif-it'>built</span>
            </span>
          </span>
        </h2>

        {/* Featured showcase — pinned stack */}
        <div ref={showcaseRef} className='-mx-6 md:-mx-12 lg:-mx-24'>
          {featured.map((project, i) => (
            <div
              key={project.slug}
              className='showcase-panel md:h-[170vh]'
            >
              <div
                className='showcase-inner sticky top-0 h-dvh md:h-dvh flex flex-col md:flex-row items-center md:items-center gap-6 md:gap-0 px-6 md:px-12 lg:px-24 overflow-hidden cursor-pointer'
                onClick={() => setSelectedProject(project)}
                data-cursor-text='View'
                data-cursor-hover
              >
                {/* Pager */}
                <span
                  className='showcase-pager absolute top-24 md:top-28 right-6 md:right-12 lg:right-24 text-[10px] uppercase tracking-[0.3em] text-text-dim'
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  P. {String(i + 3).padStart(2, '0')} / 06
                </span>

                {/* Art side */}
                <div className='showcase-art w-full md:w-[58%] flex items-center justify-center md:justify-start pt-16 md:pt-0'>
                  <ProjectMockup
                    project={project}
                    className='w-full max-w-md md:max-w-xl mx-auto md:mx-0'
                  />
                </div>

                {/* Meta side */}
                <div className='showcase-meta w-full md:w-[42%] pb-10 md:pb-0 md:pl-8 lg:pl-14'>
                  <div className='flex items-center gap-3 mb-5'>
                    <span
                      className='text-xs text-accent tabular-nums'
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      ({String(i + 1).padStart(2, '0')})
                    </span>
                    <span className='w-px h-3 bg-border' />
                    <span
                      className='text-xs text-text-dim tabular-nums'
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {project.year}
                    </span>
                    <span className='stamp text-[7px] py-1! px-2!'>
                      ★ Featured
                    </span>
                  </div>

                  <h3 className='display text-4xl md:text-5xl lg:text-6xl font-light leading-[1.02] tracking-[-0.01em] mb-5'>
                    {project.title}
                  </h3>

                  <p className='text-text-muted text-sm md:text-base leading-relaxed max-w-md mb-6'>
                    {project.description}
                  </p>

                  <div className='hidden md:flex items-center gap-2 flex-wrap mb-8'>
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className='text-[10px] tracking-wider text-text-dim'
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        [{tag}]
                      </span>
                    ))}
                  </div>

                  <span
                    className='inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.25em] text-accent'
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    Open the file
                    <svg width='16' height='16' viewBox='0 0 24 24' fill='none'>
                      <path
                        d='M7 17L17 7M17 7H7M17 7V17'
                        stroke='currentColor'
                        strokeWidth='1.5'
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* The archives */}
        <div className='pt-24 md:pt-32 pb-24 md:pb-40'>
          <div className='flex items-center gap-4 mb-8'>
            <span className='flex-1 h-px bg-border' />
            <span
              className='text-[9px] uppercase tracking-[0.35em] text-text-dim'
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              The Archives
            </span>
            <span className='flex-1 h-px bg-border' />
          </div>

          {archives.map((project, i) => {
            const index = featured.length + i + 1;
            return (
              <div
                key={project.slug}
                className='archive-item group border-t border-border last:border-b py-8 cursor-pointer'
                onClick={() => setSelectedProject(project)}
                data-cursor-text='View'
                data-cursor-hover
              >
                <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
                  <div className='flex items-baseline gap-6'>
                    <span
                      className='text-xs text-accent tabular-nums'
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      ({String(index).padStart(2, '0')})
                    </span>
                    <h3 className='display text-3xl md:text-5xl font-light group-hover:text-accent group-hover:italic group-hover:translate-x-2 transition-all duration-500'>
                      {project.title}
                    </h3>
                  </div>
                  <div className='flex items-center gap-4 ml-12 md:ml-0'>
                    <div className='hidden md:flex items-center gap-2 flex-wrap'>
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className='text-[10px] tracking-wider text-text-dim group-hover:text-text-muted transition-all duration-500'
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          [{tag}]
                        </span>
                      ))}
                    </div>
                    <span
                      className='text-xs text-text-dim tabular-nums'
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {project.year}
                    </span>
                    <span
                      className='hidden lg:inline text-[9px] uppercase tracking-[0.25em] text-accent opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-500 whitespace-nowrap'
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      Read the file →
                    </span>
                  </div>
                </div>
                <p className='md:hidden mt-3 text-sm text-text-dim ml-12 leading-relaxed'>
                  {project.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Project Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          index={projects.findIndex((p) => p.slug === selectedProject.slug) + 1}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </>
  );
}
