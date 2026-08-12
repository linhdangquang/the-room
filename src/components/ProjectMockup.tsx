import type { CSSProperties, ReactNode } from 'react';

interface Project {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  year: number;
  featured: boolean;
  color: string;
}

const mono = { fontFamily: 'var(--font-mono)' };

function Bar({
  w = '100%',
  h = 6,
  tone = 'var(--color-border)',
  className = '',
}: {
  w?: string;
  h?: number;
  tone?: string;
  className?: string;
}) {
  return <div className={`${className}`} style={{ width: w, height: h, background: tone }} />;
}

function Chip({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span
      className='px-1.5 py-[2px] text-[7px] tracking-wider uppercase'
      style={{
        fontFamily: 'var(--font-mono)',
        color: color ? `color-mix(in srgb, ${color} 80%, var(--color-text))` : 'var(--color-text-dim)',
        background: color ? `color-mix(in srgb, ${color} 14%, transparent)` : 'var(--color-bg-tertiary)',
        border: `1px solid ${color ? `color-mix(in srgb, ${color} 40%, transparent)` : 'var(--color-border)'}`,
      }}
    >
      {children}
    </span>
  );
}

function BrowserFrame({
  title,
  url,
  children,
  className = '',
}: {
  title: string;
  url: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border border-border bg-bg-secondary ${className}`}
      style={{ boxShadow: '0 30px 60px -35px var(--color-shadow)' }}
    >
      <div className='flex items-center gap-2 px-3 py-2 border-b border-border bg-bg-tertiary'>
        <span className='w-1.5 h-1.5 bg-border' />
        <span className='w-1.5 h-1.5 bg-border' />
        <span className='w-1.5 h-1.5 bg-border' />
        <span
          className='ml-2 flex-1 max-w-40 px-2 py-[3px] text-[7px] truncate text-text-dim bg-bg-secondary border border-border'
          style={mono}
        >
          {url}
        </span>
      </div>
      <div className='px-4 py-3 bg-bg-secondary'>{children}</div>
      <div className='px-4 pb-3 bg-bg-secondary'>
        <span className='text-[7px] uppercase tracking-[0.3em] text-text-dim' style={mono}>
          {title}
        </span>
      </div>
    </div>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div
      className='border-2 border-text/70 rounded-lg bg-bg-tertiary p-1.5 w-[150px]'
      style={{ boxShadow: '0 30px 50px -30px var(--color-shadow)' }}
    >
      <div className='flex justify-center pt-1 pb-1.5'>
        <span className='w-8 h-[3px] rounded-full bg-border' />
      </div>
      <div className='bg-bg-secondary border border-border'>{children}</div>
    </div>
  );
}

export default function ProjectMockup({
  project,
  className = '',
}: {
  project: Project;
  className?: string;
}) {
  const style = { '--pc': project.color } as CSSProperties;
  const pc = 'var(--pc)';

  if (project.slug === 'bus') {
    return (
      <div style={style} className={className}>
        <BrowserFrame title='Bus Registration · SharePoint Online' url='teams.ngs.com/sites/bus'>
          <div className='flex gap-3'>
            {/* Left rail */}
            <div className='w-10 shrink-0 border-r border-border pr-2 space-y-2 pt-1'>
              <Bar w='100%' h={5} tone={pc} />
              {[14, 16, 11, 13].map((w, i) => (
                <Bar key={i} w={`${w * 4}px`} h={4} tone='var(--color-border)' />
              ))}
            </div>
            {/* Form card */}
            <div className='flex-1'>
              <Bar w='45%' h={8} tone={pc} className='mb-2' />
              <div className='border border-border p-2.5 space-y-2'>
                {[
                  ['Full name', 70],
                  ['Route', 85],
                  ['Travel date', 55],
                  ['Pickup point', 65],
                ].map(([label, w]) => (
                  <div key={label as string} className='space-y-[3px]'>
                    <span className='text-[7px] uppercase tracking-wider text-text-dim' style={mono}>
                      {label}
                    </span>
                    <div className='border border-border bg-bg-tertiary px-1.5 py-[5px]'>
                      <Bar w={`${w}%`} h={4} tone='var(--color-border)' />
                    </div>
                  </div>
                ))}
                <div className='flex gap-1.5 pt-1'>
                  <div
                    className='px-3 py-[5px] text-[8px] uppercase tracking-widest text-bg'
                    style={{ ...mono, background: pc }}
                  >
                    Submit
                  </div>
                  <div className='px-3 py-[5px] text-[8px] uppercase tracking-widest text-text-dim border border-border' style={mono}>
                    Draft
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BrowserFrame>
      </div>
    );
  }

  if (project.slug === 'newsletter') {
    return (
      <div style={style} className={className}>
        <BrowserFrame title='Newsletter · Editorial CMS' url='news.ngs.com/issue/24'>
          <div className='text-center border-b-2 border-text/80 pb-2 mb-2.5'>
            <span
              className='text-[11px] tracking-[0.5em] uppercase text-text'
              style={{ fontFamily: 'var(--font-display)' }}
            >
              The Daily Brief
            </span>
          </div>
          <Bar w='92%' h={7} tone={pc} className='mb-1.5' />
          <Bar w='70%' h={7} tone={pc} className='mb-2.5' />
          <div className='flex gap-2.5 mb-2'>
            <div className='w-20 shrink-0 aspect-[4/3]' style={{ background: `color-mix(in srgb, ${pc} 25%, var(--color-bg-tertiary))`, border: '1px solid var(--color-border)' }} />
            <div className='flex-1 space-y-1 pt-0.5'>
              {[100, 88, 95, 60].map((w, i) => (
                <Bar key={i} w={`${w}%`} h={4} tone='var(--color-border)' />
              ))}
            </div>
          </div>
          <div className='flex gap-1.5 pt-1'>
            <Chip color={pc}>Company</Chip>
            <Chip color={pc}>Operations</Chip>
            <Chip>5 min read</Chip>
          </div>
        </BrowserFrame>
      </div>
    );
  }

  if (project.slug === 'warehouse') {
    return (
      <div style={style} className={`${className} flex items-end gap-3`}>
        <BrowserFrame title='Warehouse Admin · WMS' url='wms.ngs.com/operations' className='flex-1'>
          <Bar w='40%' h={8} tone={pc} className='mb-2' />
          <div className='border border-border'>
            <div className='flex gap-2 px-2 py-1.5 bg-bg-tertiary border-b border-border'>
              {['SKU', 'Item', 'Qty', 'Status'].map((h) => (
                <span key={h} className='flex-1 text-[7px] uppercase tracking-wider text-text-dim' style={mono}>
                  {h}
                </span>
              ))}
            </div>
            {[
              ['WH-1041', 60, 'INBOUND'],
              ['WH-1082', 42, 'OUTBOUND'],
              ['WH-1090', 88, 'DONE'],
              ['WH-1117', 25, 'INBOUND'],
            ].map(([sku, w, status]) => (
              <div key={sku as string} className='flex gap-2 items-center px-2 py-2 border-b border-border last:border-b-0'>
                <span className='flex-1 text-[8px] text-text-muted' style={mono}>{sku}</span>
                <div className='flex-1'><Bar w={`${w}%`} h={4} tone='var(--color-border)' /></div>
                <div className='flex-1 flex justify-end'>
                  <Chip color={status === 'DONE' ? pc : undefined}>{status}</Chip>
                </div>
              </div>
            ))}
          </div>
        </BrowserFrame>
        <PhoneFrame>
          <div className='p-2'>
            <Bar w='60%' h={7} tone={pc} className='mb-1.5' />
            <div className='space-y-1.5'>
              {[70, 85, 55, 78].map((w, i) => (
                <div key={i} className='flex items-center gap-1.5 border border-border p-1.5'>
                  <span className='w-2 h-2' style={{ background: `color-mix(in srgb, ${pc} 60%, transparent)` }} />
                  <div className='flex-1'><Bar w={`${w}%`} h={4} tone='var(--color-border)' /></div>
                </div>
              ))}
            </div>
          </div>
        </PhoneFrame>
      </div>
    );
  }

  if (project.slug === 'sicix-erp') {
    return (
      <div style={style} className={className}>
        <BrowserFrame title='SiciX ERP · Dashboard' url='erp.sicix.io/home'>
          <div className='flex gap-3'>
            {/* Sidebar */}
            <div className='w-14 shrink-0 border-r border-border pr-2.5 space-y-2 pt-1'>
              <Bar w='70%' h={6} tone={pc} className='mb-2' />
              {['Dashboard', 'Sales', 'Inventory', 'Finance', 'HR'].map((item, i) => (
                <span
                  key={item}
                  className={`block text-[7px] uppercase tracking-wider ${i === 0 ? 'text-accent' : 'text-text-dim'}`}
                  style={mono}
                >
                  {item}
                </span>
              ))}
            </div>
            <div className='flex-1'>
              {/* KPI cards */}
              <div className='grid grid-cols-3 gap-2 mb-2'>
                {[40, 70, 55].map((w, i) => (
                  <div key={i} className='border border-border p-2'>
                    <Bar w='60%' h={4} tone='var(--color-border)' className='mb-1.5' />
                    <Bar w={`${w}%`} h={7} tone={i === 1 ? pc : 'var(--color-text-dim)'} />
                  </div>
                ))}
              </div>
              {/* Chart */}
              <div className='border border-border p-2.5 mb-2'>
                <div className='flex items-end gap-1.5 h-12'>
                  {[35, 55, 40, 75, 50, 90, 65, 45, 80, 60, 95, 70].map((h, i) => (
                    <div
                      key={i}
                      className='flex-1'
                      style={{
                        height: `${h}%`,
                        background: `color-mix(in srgb, ${pc} ${i % 3 === 0 ? 80 : 45}%, var(--color-bg-tertiary))`,
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className='flex gap-1.5'>
                <Chip color={pc}>Q3 report</Chip>
                <Chip>Microservices</Chip>
              </div>
            </div>
          </div>
        </BrowserFrame>
      </div>
    );
  }

  if (project.slug === 'sicix-mobile') {
    return (
      <div style={style} className={`${className} flex items-end gap-3`}>
        <PhoneFrame>
          <div className='p-2'>
            <div className='flex items-center justify-between mb-1.5'>
              <Bar w='40%' h={7} tone={pc} />
              <span className='w-3 h-3 border border-border' />
            </div>
            <div className='border border-border px-1.5 py-[5px] mb-1.5'>
              <Bar w='80%' h={4} tone='var(--color-border)' />
            </div>
            {[60, 75, 50, 68, 55].map((w, i) => (
              <div key={i} className='flex items-center gap-1.5 border-b border-border last:border-b-0 py-1.5'>
                <span className='w-3.5 h-3.5 border border-border' style={{ background: i === 1 ? `color-mix(in srgb, ${pc} 30%, transparent)` : 'transparent' }} />
                <div className='flex-1'><Bar w={`${w}%`} h={4} tone='var(--color-border)' /></div>
              </div>
            ))}
          </div>
        </PhoneFrame>
        <PhoneFrame>
          <div className='p-2'>
            <Bar w='55%' h={7} tone={pc} className='mb-2' />
            <div className='flex justify-end mb-1'>
              <div className='px-2 py-1.5 max-w-24' style={{ background: `color-mix(in srgb, ${pc} 20%, var(--color-bg-tertiary))` }}>
                <Bar w='90%' h={3} tone='var(--color-text-dim)' />
                <Bar w='60%' h={3} tone='var(--color-text-dim)' className='mt-[3px]' />
              </div>
            </div>
            <div className='px-2 py-1.5 max-w-24 border border-border'>
              <Bar w='85%' h={3} tone='var(--color-border)' />
              <Bar w='50%' h={3} tone='var(--color-border)' className='mt-[3px]' />
            </div>
            <div className='flex justify-end mt-1'>
              <div className='px-2 py-1.5 max-w-20' style={{ background: `color-mix(in srgb, ${pc} 20%, var(--color-bg-tertiary))` }}>
                <Bar w='80%' h={3} tone='var(--color-text-dim)' />
              </div>
            </div>
            <div className='flex gap-1 pt-2 mt-1.5 border-t border-border'>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className='flex-1 h-3' style={{ background: i === 0 ? `color-mix(in srgb, ${pc} 50%, transparent)` : 'transparent', border: i === 0 ? 'none' : '1px solid var(--color-border)' }} />
              ))}
            </div>
          </div>
        </PhoneFrame>
      </div>
    );
  }

  // sicix-crm — kanban
  return (
    <div style={style} className={className}>
      <BrowserFrame title='SiciX CRM · Pipeline' url='crm.sicix.io/board'>
        <div className='flex items-center justify-between mb-2'>
          <Bar w='35%' h={8} tone={pc} />
          <div className='flex gap-1.5'>
            <Chip color={pc}>Board</Chip>
            <Chip>List</Chip>
          </div>
        </div>
        <div className='grid grid-cols-3 gap-2'>
          {[
            { name: 'New', cards: 3 },
            { name: 'In Progress', cards: 2 },
            { name: 'Done', cards: 2 },
          ].map((col) => (
            <div key={col.name} className='border border-border bg-bg-tertiary p-1.5'>
              <span className='block text-[7px] uppercase tracking-wider text-text-dim mb-1.5' style={mono}>
                {col.name}
              </span>
              <div className='space-y-1.5'>
                {Array.from({ length: col.cards }).map((_, i) => (
                  <div key={i} className='border border-border bg-bg-secondary p-1.5'>
                    <Bar w={`${[70, 55, 80][i] ?? 65}%`} h={4} tone='var(--color-text-dim)' className='mb-1' />
                    <div className='flex items-center justify-between'>
                      <span
                        className='w-2 h-2'
                        style={{ background: i === 0 ? `color-mix(in srgb, ${pc} 70%, transparent)` : 'var(--color-border)' }}
                      />
                      <Bar w='30%' h={3} tone='var(--color-border)' />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </BrowserFrame>
    </div>
  );
}
