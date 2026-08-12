interface Project {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  year: number;
  body: string;
}

interface ExperienceEntry {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  location?: string;
  body: string;
}

function formatDate(dateStr: string): string {
  if (dateStr.toLowerCase() === 'present') return 'Present';
  const [year, month] = dateStr.split('-');
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${months[parseInt(month) - 1]} ${year}`;
}

function extractBullets(html: string): string[] {
  return [...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').trim(),
  );
}

export default function PrintCV({
  projects,
  experience,
}: {
  projects: Project[];
  experience: ExperienceEntry[];
}) {
  return (
    <div className='print-cv'>
      <header className='pcv-header'>
        <h1 className='pcv-name'>Linh Dang Quang</h1>
        <p className='pcv-role'>Software Developer</p>
        <p className='pcv-contact'>
          Hanoi, Vietnam · dangquanglinh48@gmail.com · (+84) 387-708-931 ·
          github.com/linhdangquang
        </p>
      </header>

      <section className='pcv-section'>
        <h2 className='pcv-h'>Summary</h2>
        <p className='pcv-p'>
          Software developer with 3+ years of experience building web and
          mobile applications. Specializes in React, Flutter, and SharePoint
          solutions — enterprise ERP systems, warehouse management platforms,
          and cross-platform mobile apps. TOEIC 825.
        </p>
      </section>

      <section className='pcv-section'>
        <h2 className='pcv-h'>Experience</h2>
        {experience.map((e, i) => (
          <div key={i} className='pcv-job'>
            <div className='pcv-job-head'>
              <h3 className='pcv-job-role'>{e.role}</h3>
              <span className='pcv-job-date'>
                {formatDate(e.startDate)} — {formatDate(e.endDate)}
              </span>
            </div>
            <p className='pcv-job-co'>
              {e.company}
              {e.location ? ` · ${e.location}` : ''}
            </p>
            <ul className='pcv-bullets'>
              {extractBullets(e.body).map((b, j) => (
                <li key={j}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className='pcv-section'>
        <h2 className='pcv-h'>Selected Projects</h2>
        {projects.map((p) => (
          <div key={p.slug} className='pcv-job'>
            <div className='pcv-job-head'>
              <h3 className='pcv-job-role'>{p.title}</h3>
              <span className='pcv-job-date'>{p.year}</span>
            </div>
            <p className='pcv-p'>{p.description}</p>
          </div>
        ))}
      </section>

      <section className='pcv-section'>
        <h2 className='pcv-h'>Skills</h2>
        <p className='pcv-p'>
          JavaScript · TypeScript · Dart · React · Flutter · Next.js · Spring
          Boot · SPFx · Tailwind CSS · Ant Design · MUI · Bootstrap · Git ·
          Docker · CI/CD · RESTful APIs
        </p>
      </section>

      <footer className='pcv-footer'>
        Set in Fraunces &amp; Inter — printed from the portfolio
      </footer>
    </div>
  );
}
