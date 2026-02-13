import { useRef, useState } from 'react';
import { useGSAP, gsap } from '../hooks/useGSAP';
import ProjectModal from './ProjectModal';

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
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const imageRevealRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Section heading
      const heading = sectionRef.current?.querySelector('.section-heading');
      if (heading) {
        gsap.from(heading, {
          scrollTrigger: {
            trigger: heading,
            start: 'top 85%',
          },
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
        });
      }

      // Project items stagger
      const items = sectionRef.current?.querySelectorAll('.project-item');
      items?.forEach((item, i) => {
        gsap.from(item, {
          scrollTrigger: {
            trigger: item,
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
    { scope: sectionRef }
  );

  // Handle hover image follow
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!imageRevealRef.current || hoveredIndex === null) return;
    gsap.to(imageRevealRef.current, {
      x: e.clientX - 160,
      y: e.clientY - 100,
      duration: 0.4,
      ease: 'power3.out',
    });
  };

  return (
    <>
      <section
        ref={sectionRef}
        id="projects"
        className="py-24 md:py-40 px-6 md:px-12 lg:px-24"
        onMouseMove={handleMouseMove}
      >
        {/* Section label */}
        <div className="flex items-center gap-4 mb-16">
          <span
            className="text-xs tracking-[0.3em] uppercase text-accent"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            02
          </span>
          <div className="h-[1px] w-12 bg-accent" />
          <span
            className="text-xs tracking-[0.3em] uppercase text-text-muted"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Projects
          </span>
        </div>

        {/* Section heading */}
        <h2
          className="section-heading text-3xl md:text-5xl lg:text-6xl font-bold mb-16"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Selected <span className="text-accent">Work</span>
        </h2>

        {/* Project list */}
        <div className="relative">
          {projects.map((project, index) => (
            <div
              key={project.slug}
              className="project-item group border-t border-border last:border-b py-8 md:py-10 cursor-pointer"
              onClick={() => setSelectedProject(project)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              data-cursor-text="View"
              data-cursor-hover
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Left: number + title */}
                <div className="flex items-baseline gap-6">
                  <span
                    className="text-sm text-text-dim"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3
                    className="text-2xl md:text-4xl lg:text-5xl font-bold group-hover:text-accent transition-colors duration-500"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {project.title}
                  </h3>
                </div>

                {/* Right: tags + year */}
                <div className="flex items-center gap-4 md:gap-6 ml-12 md:ml-0">
                  <div className="hidden md:flex items-center gap-2 flex-wrap">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] tracking-wider uppercase px-2 py-1 border border-border rounded-full text-text-dim group-hover:border-accent/30 group-hover:text-text-muted transition-all duration-500"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span
                    className="text-sm text-text-dim"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {project.year}
                  </span>

                  {/* Arrow */}
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="text-text-dim group-hover:text-accent group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-500"
                  >
                    <path
                      d="M7 17L17 7M17 7H7M17 7V17"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              </div>

              {/* Description - visible on mobile only */}
              <p className="md:hidden mt-3 text-sm text-text-dim ml-12 leading-relaxed">
                {project.description}
              </p>
            </div>
          ))}

          {/* Floating image on hover (desktop) */}
          <div
            ref={imageRevealRef}
            className="hidden lg:block fixed top-0 left-0 w-[320px] h-[200px] pointer-events-none z-50 overflow-hidden rounded-lg"
            style={{
              opacity: hoveredIndex !== null ? 1 : 0,
              transform: 'scale(0.9)',
              transition: 'opacity 0.3s ease, transform 0.3s ease',
              ...(hoveredIndex !== null && { transform: 'scale(1)' }),
            }}
          >
            {hoveredIndex !== null && (
              <div
                className="w-full h-full flex items-center justify-center text-2xl font-bold"
                style={{
                  fontFamily: 'var(--font-display)',
                  background: `linear-gradient(135deg, ${projects[hoveredIndex].color}22, var(--color-bg-tertiary))`,
                  border: `1px solid ${projects[hoveredIndex].color}33`,
                  color: projects[hoveredIndex].color,
                }}
              >
                {projects[hoveredIndex].title.charAt(0)}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Project Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </>
  );
}
