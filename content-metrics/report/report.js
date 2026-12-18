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
function render() {
  const m = Number(byId('month').value);
  byId('summary').textContent = analysis[m].summary;
  byId('compare').textContent = `${months[m]} vs ${months[m-1]} 2026 · Choose a metric to rank the pages.`;
  byId('actions').innerHTML = analysis[m].actions.map(item => '<li>'+item+'</li>').join('');
  byId('metrics').replaceChildren(...metrics.map(([name],i) => {
    const b = document.createElement('button');
    const now = total(m,i), prev = total(m-1,i);
    const delta = Math.abs((now-prev)/prev*100).toFixed(1);
    const change = now === prev ? 'No change' : (now>prev ? 'Up ' : 'Down ') + delta + '%';
    b.innerHTML = `<span>${name}</span><strong>${number(now)}</strong><small>${change} from ${number(prev)}</small>`;
    b.onclick = () => { metric = i; drawChart(m); };
    return b;
  }));
  byId('pages').innerHTML = records[m].map(([visits,clicks,enquiries,contacts], i) =>
    `<tr><th scope="row">${pages[i]}</th><td>${number(visits)}</td><td>${number(clicks)}</td><td>${(clicks*100/visits).toFixed(1)}%</td><td>${enquiries}</td><td>${contacts}</td></tr>`
  ).join('');
  drawChart(m);
}
byId('month').addEventListener('change',render);
render();
