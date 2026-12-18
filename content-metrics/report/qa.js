'use strict';
// Each mismatch is simulated independently of the sample metrics on the dashboard.
function reconcile(source,warehouse,sameDefinition,sameWindow){
  if(warehouse===null)return ['Investigate','The warehouse count is missing. An empty field is not a zero. Request a fresh export before using this metric.'];
  if(!sameWindow)return ['Investigate','The warehouse includes part of the following month. Match the date range and timezone before comparing the counts.'];
  if(!sameDefinition)return ['Add a caveat','The totals use different counting rules. Label the source metric clearly and keep it out of the combined figure until the team agrees on one definition.'];
  if(warehouse!==source)return ['Investigate','The periods and definitions match, but the totals differ. Check the export timestamp, duplicate IDs and excluded records. Hold the combined figure.'];
  return ['Ready to share','The counts, dates and definitions agree for this metric. Share the figure with its source and period. It still cannot establish revenue attribution.'];
}
const qaEl=id=>document.getElementById(id);
function showQA(m,source){
  const crm=source==='crm'||(source==='all'&&qaEl('qaMetric').value==='crm');
  qaEl('pickMetric').hidden=source!=='all';
  const name=crm?'HubSpot':'GA4';
  const label=crm?'New contacts':'Sessions with a CTA click';
  const key=crm?3:1;
  const value=total(m,key);
  const definition=crm?'Distinct newly created contacts':'One click per session';
  const issue=qaEl('case').value;
  const aligned=qaEl('fix').checked;
  const windowOK=issue!=='dates'||aligned;
  const rulesOK=issue!=='definition'||aligned;
  const initial={dates:value+7,definition:value,duplicates:value+11,absent:null,match:value};
  const warehouse=aligned?value:initial[issue];
  const [decision,reason]=reconcile(value,warehouse,rulesOK,windowOK);
  const date=months[m]+' 2026';
  qaEl('qaTitle').textContent=label+' · '+date;
  qaEl('sourceName').textContent=name;
  qaEl('sourceCount').textContent=number(value);
  qaEl('whCount').textContent=warehouse===null?'Missing':number(warehouse);
  qaEl('sourceRule').textContent=date+' · '+definition;
  qaEl('whRule').textContent=warehouse===null?'No extract available':date+(windowOK?'':' plus one day')+' · '+(rulesOK?definition:crm?'All contacts with activity':'Every click event');
  qaEl('delta').textContent=warehouse===null?'Difference unavailable':(warehouse-value>0?'+':'')+number(warehouse-value)+' difference in recorded totals';
  qaEl('verdict').textContent=decision;
  qaEl('verdict').dataset.status=decision;
  qaEl('reason').textContent=reason;
  qaEl('fixLabel').hidden=issue==='match';
  qaEl('fixAction').textContent={dates:'Match the reporting window',definition:'Use the same counting rule',duplicates:'Remove 11 duplicate records',absent:'Load the missing extract',match:''}[issue];
}
for(const id of ['case','qaMetric','fix']){
  qaEl(id).onchange=()=>{if(id!=='fix')qaEl('fix').checked=false;render()};
}
