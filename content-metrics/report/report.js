'use strict';
// All records are invented. Each row contains sessions, sessions with a CTA click,
// enquiry form submissions and distinct new contacts, in that order.
const pages = ['Shift planner guide', 'Payroll checklist', 'Holiday cover template', 'Mobile app walkthrough'];
const months = ['March', 'April', 'May', 'June'];
const records = [
  [[1300,104,30,20],[750,75,19,11],[520,52,16,11],[430,18,4,3]],
  [[1800,108,26,15],[880,110,38,24],[600,60,18,12],[520,22,6,4]],
  [[2300,138,34,17],[960,144,44,28],[740,74,25,15],[600,24,7,4]],
  [[1700,153,48,32],[1100,165,55,36],[820,123,50,40],[680,34,9,5]]
];
const metrics = [
  ['Sessions', 'GA4 measures visits. The same person can start more than one session.'],
  ['CTA clicks', 'Each session counts once if the visitor clicks the main call to action.'],
  ['Enquiries', 'HubSpot counts form submissions, including repeat enquiries.'],
  ['New contacts', 'HubSpot counts each newly created contact once, even if they enquire twice.']
];
const analysis = [
  null,
  {
    summary: 'The shift planner guide attracted 500 more visits than in March but brought in five fewer new contacts. The payroll checklist more than doubled its new contacts.',
    actions: ['Move the planner example closer to the top of the guide and test click rate.', 'Feature the payroll checklist in the next email and track new contacts.', 'Ask sales which payroll questions come up after someone submits the form.']
  },
  {
    summary: 'Half of May’s sessions started on the shift planner guide. The payroll checklist brought in 28 new contacts from fewer than half as many visits.',
    actions: ['Test a payroll checklist link in the shift planner guide.', 'Use the holiday template in a seasonal campaign and compare new contacts.', 'Watch a mobile user find the next step. Only 4% of mobile walkthrough sessions included a CTA click.']
  },
  {
    summary: 'June brought fewer visits but 49 more new contacts than May. The holiday cover template led on new contacts, even though the shift planner guide attracted more than twice the traffic.',
    actions: ['Promote the holiday template before the next long weekend.', 'Test the template’s call to action in the planner guide, where click rate is lower.', 'Ask sales to link new contacts to deals before claiming a revenue impact.']
  }
];
const number = n => n.toLocaleString('en-AU');
const total = (m, k) => records[m].reduce((sum, row) => sum + row[k], 0);
const byId = id => document.getElementById(id);
let metric = 0;
function drawChart(m) {
  const values = records[m].map((row, i) => ({name: pages[i], count: row[metric]}))
    .sort((a,b) => b.count - a.count);
  byId('measure').textContent = metrics[metric][0] + ' by page';
  byId('explain').textContent = metrics[metric][1];
  byId('chart').innerHTML = values.map(v =>
    `<div class="bar"><div class="row"><span>${v.name}</span><b>${number(v.count)}</b></div>
    <div class="track" aria-hidden="true"><div style="width:${100*v.count/values[0].count}%"></div></div></div>`
  ).join('');
  Array.from(byId('metrics').children).forEach((b,i) => b.setAttribute('aria-pressed',String(i === metric)));
}
let view = 'dashboard';
const channels = {
  all: {label:'Combined', indices:[0,1,2,3], columns:[0,1,2,3,4,5]},
  ga: {label:'GA4', indices:[0,1], columns:[0,1,2,3]},
  crm: {label:'HubSpot', indices:[2,3], columns:[0,4,5]}
};
function monthCopy(m,source) {
  const row = k => number(total(m,k));
  const change = k => {
    const d = total(m,k)-total(m-1,k);
    return d ? number(Math.abs(d))+(d>0?' more':' fewer') : 'the same number of';
  };
  const top = k => records[m].reduce((best,r,i)=>r[k]>records[m][best][k]?i:best,0);
  const ga = {
    headline: `The ${pages[top(0)].toLowerCase()} led on visits. The most clicks came from the ${pages[top(1)].toLowerCase()}.`,
    facts: `GA4 recorded ${row(0)} sessions, ${change(0)} than in ${months[m-1]}. Visitors clicked the main CTA in ${row(1)} sessions (${(100*total(m,1)/total(m,0)).toFixed(1)}%).`,
    gap: 'A click tells us someone took the next step. It doesn’t confirm an enquiry or a sale.',
    actions: [
      'Test a new CTA placement on the '+pages[top(0)].toLowerCase()+'.',
      'Compare mobile and desktop click rates on the walkthrough.',
      'Check that each page records its main CTA only once per session.'
    ]
  };
  const crm = {
    headline: `The ${pages[top(3)].toLowerCase()} brought in the most new contacts (${records[m][top(3)][3]}).`,
    facts: `HubSpot recorded ${row(2)} enquiries and ${row(3)} new contacts, ${change(3)} new contacts than in ${months[m-1]}.`,
    gap: 'We can count new contacts. Without a reliable link to deals, the revenue these pages influenced is unknown.',
    actions: [
      'Ask sales to review the fit of new contacts from the '+pages[top(3)].toLowerCase()+'.',
      'Check for repeat submissions before comparing enquiries with new contacts.',
      'Link contacts to deals before estimating pipeline impact.'
    ]
  };
  if(source==='ga') return ga;
  if(source==='crm') return crm;
  return {...analysis[m],headline:analysis[m].summary,facts:ga.facts+' '+crm.facts,gap:crm.gap};
}
function updateOutput(m,source,copy) {
  const shown = view!=='dashboard';
  byId('reportView').hidden=shown;
  byId('output').hidden=!shown||view==='qa';
  byId('qa').hidden=view!=='qa';
  document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
  if(!shown) return;
  if(view==='qa'){showQA(m,source);return}
  const period=months[m]+' 2026';
  const check = (part,whole) => records[m].every(r=>r[part]<=r[whole]);
  const lines = [
    source!=='crm' && (check(1,0) ? 'GA4 event check · Sessions with a CTA click do not exceed total sessions on any page.' : 'Check GA4 session counts before sharing.'),
    source!=='ga' && (check(3,2) ? 'HubSpot check · New contacts do not exceed enquiry counts on any page. Repeat submissions are counted separately.' : 'Check new contact counts before sharing.')
  ].filter(Boolean);
  const outputs={
    slack:['Slack draft',[
      'Hey team! '+copy.headline,
      'My pick for next month · '+copy.actions[0],
      'One caveat · '+copy.gap
    ]],
    leadership:['Leadership brief',[
      copy.facts, 'Decision to consider · '+copy.actions[0], 'Confidence · '+copy.gap
    ]],
    marketing:['Marketing update',[
      copy.headline, copy.facts, 'Next month’s priorities', ...copy.actions.map((a,i)=>(i+1)+'. '+a)
    ]],
    log:['Sample run log',[
      'Scheduled for '+['','1 May','1 June','1 July'][m]+' 2026 · First working day after the reporting month.',
      'Period · '+period+' compared with '+months[m-1]+' 2026. Four landing pages in each month.',
      ...lines,
      'Review required · '+copy.gap,
      'Drafts prepared for review. External validation and delivery are disabled in this demo.'
    ]]
  };
  byId('stamp').textContent=period+' · '+channels[source].label+' · Sample output';
  byId('subject').textContent=outputs[view][0];
  byId('message').textContent=outputs[view][1].join('\n\n');
}
function render() {
  const m = Number(byId('month').value);
  const source=byId('channel').value;
  const {indices,columns}=channels[source];
  const copy=monthCopy(m,source);
  if(!indices.includes(metric))metric=indices[0];
  updateOutput(m,source,copy);
  byId('metrics').classList.toggle('filtered',source!=='all');
  byId('summary').textContent=copy.headline;
  byId('caveat').innerHTML='<b>Tracking gap</b><br>'+copy.gap;
  byId('compare').textContent = `${months[m]} vs ${months[m-1]} 2026 · Choose a metric to rank the pages.`;
  byId('actions').innerHTML = copy.actions.map(item => '<li>'+item+'</li>').join('');
  byId('metrics').replaceChildren(...metrics.map(([name],i) => {
    const b = document.createElement('button');
    const now = total(m,i), prev = total(m-1,i);
    const delta = Math.abs((now-prev)/prev*100).toFixed(1);
    const change = now === prev ? 'No change' : (now>prev ? 'Up ' : 'Down ') + delta + '%';
    b.innerHTML = `<span>${name}</span><strong>${number(now)}</strong><small>${change} from ${number(prev)}</small>`;
    b.hidden=!indices.includes(i);
    b.onclick = () => { metric = i; drawChart(m); };
    return b;
  }));
  byId('pages').innerHTML = records[m].map(([visits,clicks,enquiries,contacts], i) =>
    `<tr><th scope="row">${pages[i]}</th><td>${number(visits)}</td><td>${number(clicks)}</td><td>${(clicks*100/visits).toFixed(1)}%</td><td>${enquiries}</td><td>${contacts}</td></tr>`
  ).join('');
  document.querySelectorAll('.table-wrap tr').forEach(tr=>Array.from(tr.cells).forEach((cell,i)=>cell.hidden=!columns.includes(i)));
  drawChart(m);
}
byId('views').addEventListener('click',event=>{
  if(!event.target.dataset.view)return;
  view=event.target.dataset.view;
  render();
});
for(const id of ['channel','month']) byId(id).addEventListener('change',()=>{byId('fix').checked=false;render()});
render();
