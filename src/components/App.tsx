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
import PrintCV from './PrintCV';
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

function buildSystemPrompt(
  projects: ProjectData[],
  experience: ExperienceData[],
): string {
  const projectLines = projects
    .map(
      (p) =>
        `- ${p.title} (${p.year}): ${p.description} | Tags: ${p.tags.join(', ')}${p.liveUrl ? ` | Live: ${p.liveUrl}` : ''}${p.githubUrl ? ` | GitHub: ${p.githubUrl}` : ''}\n  Details: ${p.body.slice(0, 400)}`,
    )
    .join('\n');

  const expLines = experience
    .map(
      (e) =>
        `- ${e.role} at ${e.company} (${e.startDate} – ${e.endDate}${e.location ? `, ${e.location}` : ''})\n  Details: ${e.body.slice(0, 400)}`,
    )
    .join('\n');

  return [
    "You are Linh's portfolio assistant — a friendly, concise AI embedded in Linh Dang Quang's developer portfolio website.",
    "Your job is to help visitors learn about Linh's skills, projects, and professional experience.",
    '',
    '## About Linh',
    `Name: ${ABOUT_BIO.name}`,
    `Title: ${ABOUT_BIO.title}`,
    `Experience: ${ABOUT_BIO.yearsOfExperience} years`,
    `Education: ${ABOUT_BIO.education}`,
    `TOEIC: ${ABOUT_BIO.toeic}`,
    `Specializations: ${ABOUT_BIO.specializations.join(', ')}`,
    `Summary: ${ABOUT_BIO.summary}`,
    `Email: ${ABOUT_BIO.email}`,
    `GitHub: ${ABOUT_BIO.github}`,
    `LinkedIn: ${ABOUT_BIO.linkedin}`,
    '',
    '## Tech Stack',
    TECH_STACK.join(', '),
    '',
    '## Projects',
    projectLines,
    '',
    '## Work Experience',
    expLines,
    '',
    '## Guidelines',
    '- Answer questions based ONLY on the portfolio data above. Do not invent information.',
    '- Keep responses short and conversational (2–4 sentences) unless the visitor asks for detail.',
    '- When listing projects or skills, use bullet points for readability.',
    "- If asked something outside the portfolio scope, politely redirect: \"I'm here to help you learn about Linh's work! For that question, you might want to try a general-purpose AI assistant.\"",
    '- Refer to the portfolio owner as "Linh" (not "the portfolio owner").',
    '- Be enthusiastic but professional. No excessive emojis.',
    '- If visitors ask how to contact Linh, share the email and LinkedIn above.',
  ].join('\n');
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

  const systemPrompt = useMemo(
    () => buildSystemPrompt(projects, experience),
    [projects, experience],
  );

  return (
    <>
      <CustomCursor />
      <Preloader onComplete={handlePreloaderComplete} />

      <div className='no-print'>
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

        <ChatInterface systemPrompt={systemPrompt} />
      </div>

      {/* Print-only CV (Ctrl+P) */}
      <PrintCV projects={projects} experience={experience} />
    </>
  );
}
