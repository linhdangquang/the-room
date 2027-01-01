const user = 'linhdangquang';
const day = 86400000;

export function activityDays(events, now = Date.now()) {
  const localDay = ms => Math.floor((ms + 7 * 3600000) / day);
  const today = localDay(now);
  const counts = Array(28).fill(0);
  for (const event of events) {
    const age = today - localDay(Date.parse(event.created_at));
    if (age >= 0 && age < counts.length) counts[27-age]++;
  }
  return counts;
}

async function get(path) {
  const response = await fetch(`https://api.github.com/users/${user}/${path}`, {
    signal: AbortSignal.timeout(8000), referrerPolicy:'no-referrer',
  });
  if (!response.ok) throw new Error('GitHub unavailable');
  return response.json();
}

export function setupGitHub(t) {
  const dialog = document.querySelector('#activity');
  const status = dialog.querySelector('[role=status]');
  const graph = dialog.querySelector('.events');
  const list = dialog.querySelector('ul');
  const retry = dialog.querySelector('[data-retry]');
  let updated = 0;
  async function load() {
    if (dialog.getAttribute('aria-busy')==='true' || Date.now()-updated<600000) return;
    dialog.setAttribute('aria-busy','true');
    retry.hidden=true;
    status.textContent=t.loading;
    const [repos,events]=await Promise.allSettled([
      get('repos?sort=pushed&per_page=4'),get('events/public?per_page=100'),
    ]);
    const hasEvents=Array.isArray(events.value);
    const hasRepos=Array.isArray(repos.value);
    graph.replaceChildren();
    list.replaceChildren();
    if (hasEvents) {
      const counts=activityDays(events.value);
      const formatDay=new Intl.DateTimeFormat(document.documentElement.lang,{day:'numeric',month:'short',timeZone:'Asia/Ho_Chi_Minh'});
      const peak=Math.max(1,...counts);
      for (const [index,count] of counts.entries()) {
        const bar=document.createElement('i');
        bar.style.height=`${4+count*46/peak}px`;
        bar.dataset.count=String(count);
        bar.title=`${formatDay.format(Date.now()-(27-index)*day)}: ${count}`;
        graph.append(bar);
      }
      status.textContent=`${t.events}: ${counts.reduce((a,b)=>a+b,0)}`;
    } else status.textContent=t.githubError;
    if (hasEvents && !hasRepos) status.textContent+=` · ${t.githubError}`;
    if (hasRepos) {
      const date = new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'medium',timeZone:'Asia/Ho_Chi_Minh'});
      for(const repo of repos.value) {
        if (!/^[\w.-]+$/.test(repo.name) || repo.private || !Number.isFinite(Date.parse(repo.pushed_at))) continue;
        const li=document.createElement('li');
        const link=document.createElement('a');
        link.href=`https://github.com/${user}/${repo.name}`;
        link.textContent=repo.name;
        const detail=document.createElement('small');
        detail.textContent=[repo.language,date.format(new Date(repo.pushed_at))].filter(Boolean).join(' · ');
        li.append(link,detail);
        list.append(li);
      }
    }
    graph.hidden=!hasEvents;
    dialog.querySelector('h3').hidden=!list.childElementCount;
    retry.hidden=hasRepos && hasEvents;
    dialog.setAttribute('aria-busy','false');
    if (retry.hidden) updated=Date.now();
  }
  document.querySelector('#github').onclick=e=>{
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    dialog.showModal();
    load();
  };
  retry.onclick=load;
  dialog.querySelector('.close').onclick=()=>dialog.close();
  return dialog;
}
