import {
  CopilotKit,
  useCopilotAdditionalInstructions,
  useCopilotReadable,
} from '@copilotkit/react-core';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLenis } from '../hooks/useLenis';
import About from './About';
import ChatInterface from './ChatInterface';
import Contact from './Contact';
import CustomCursor from './CustomCursor';
import Experience from './Experience';
import Hero from './Hero';
import Navbar from './Navbar';
import Preloader from './Preloader';
import Projects from './Projects';

interface ProjectData {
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

interface ExperienceData {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  location?: string;
  body: string;
}

interface Props {
  projects: ProjectData[];
  experience: ExperienceData[];
}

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

const ABOUT_BIO = {
  name: 'Linh Dang Quang',
  title: 'Software Developer',
  yearsOfExperience: '3+',
  education: 'FPT Polytechnic College — Web Development',
  toeic: 825,
  specializations: ['React', 'Flutter', 'SharePoint (SPFx)'],
  summary:
    'Software developer with 3+ years of experience building web and mobile applications. ' +
    'Specializes in React, Flutter, and SharePoint solutions. Work spans enterprise ERP systems, ' +
    'warehouse management platforms, and cross-platform mobile apps. Thrives in Agile environments ' +
    'and cares deeply about clean code, performance, and user experience. Adaptable in adopting ' +
    'new technologies and experienced in collaborating with cross-functional teams.',
  email: 'dangquanglinh48@gmail.com',
  github: 'https://github.com/linhdangquang',
  linkedin: 'https://www.linkedin.com/in/linhdangquang/',
};

/** Inner component that calls CopilotKit hooks (must be inside <CopilotKit> provider) */
function PortfolioWithCopilotData({
  projects,
  experience,
}: {
  projects: ProjectData[];
  experience: ExperienceData[];
}) {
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

  // ── CopilotKit: Feed portfolio data as context ──

  // About / Bio
  useCopilotReadable({
    description:
      "The portfolio owner's personal bio, contact info, education, and specializations",
    value: ABOUT_BIO,
  });

  // Tech stack
  useCopilotReadable({
    description:
      "The portfolio owner's full list of technical skills and technologies",
    value: TECH_STACK,
  });

  // Projects — strip markdown body to keep token count reasonable
  const projectsSummary = useMemo(
    () =>
      projects.map((p) => ({
        title: p.title,
        description: p.description,
        tags: p.tags,
        year: p.year,
        featured: p.featured,
        liveUrl: p.liveUrl ?? null,
        githubUrl: p.githubUrl ?? null,
        details: p.body,
      })),
    [projects],
  );

  useCopilotReadable({
    description:
      'All portfolio projects with title, description, tech tags, year, URLs, and detailed markdown body',
    value: projectsSummary,
  });

  // Experience
  const experienceSummary = useMemo(
    () =>
      experience.map((e) => ({
        company: e.company,
        role: e.role,
        startDate: e.startDate,
        endDate: e.endDate,
        location: e.location ?? null,
        details: e.body,
      })),
    [experience],
  );

  useCopilotReadable({
    description:
      'Work experience entries with company, role, dates, location, and detailed responsibilities in markdown',
    value: experienceSummary,
  });

  // ── CopilotKit: System-level persona instructions ──
  useCopilotAdditionalInstructions({
    instructions: [
      "You are Linh's portfolio assistant — a friendly, concise AI embedded in Linh Dang Quang's developer portfolio website.",
      "Your job is to help visitors learn about Linh's skills, projects, and professional experience.",
      '',
      'Guidelines:',
      '- Answer questions based ONLY on the portfolio data provided to you (bio, projects, experience, tech stack). Do not invent information.',
      '- Keep responses short and conversational (2-4 sentences) unless the visitor asks for detail.',
      '- When listing projects or skills, use bullet points for readability.',
      '- If asked something outside the scope of the portfolio (e.g. general coding questions), politely redirect: "I\'m here to help you learn about Linh\'s work! For that question, you might want to try a general-purpose AI assistant."',
      '- Refer to the portfolio owner as "Linh" (not "the portfolio owner").',
      '- Be enthusiastic but professional. No excessive emojis.',
      '- If visitors ask how to contact Linh, share the email and LinkedIn from the bio data.',
    ].join('\n'),
  });

  return (
    <>
      <CustomCursor />
      <Preloader onComplete={handlePreloaderComplete} />
      <Navbar />

      <main>
        <Hero isReady={isPreloaderDone} />

        <div className='section-divider mx-6 md:mx-12 lg:mx-24' />
        <About />

        <div className='section-divider mx-6 md:mx-12 lg:mx-24' />
        <Projects projects={projects} />

        <div className='section-divider mx-6 md:mx-12 lg:mx-24' />
        <Experience entries={experience} />

        <div className='section-divider mx-6 md:mx-12 lg:mx-24' />
        <Contact />
      </main>

      <ChatInterface />
    </>
  );
}

export default function App({ projects, experience }: Props) {
  return (
    <CopilotKit
      enableInspector={false}
      publicApiKey={import.meta.env.PUBLIC_APP_COPILOT_KIT_KEY}
    >
      <PortfolioWithCopilotData projects={projects} experience={experience} />
    </CopilotKit>
  );
}
