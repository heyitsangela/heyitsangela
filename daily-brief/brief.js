'use strict';
const tasks = [
  {id:'copy',via:'Email',name:'Approve launch copy',minutes:15,reason:'Design needs approval before the 10 am handoff.',priority:2},
  {id:'prep',via:'Calendar',name:'Prepare the partner call',minutes:20,reason:'Bring talking points to your next meeting.',priority:3},
  {id:'copy',via:'Chat',name:'Reminder about launch approval'},
  {id:'page',via:'Task board',name:'Review the pricing page',minutes:45,reason:'The web team needs feedback by noon.',priority:4},
  {id:'notes',via:'Email',name:'Reply to the speaker',minutes:10,reason:'Confirm the session title by 3 pm.',priority:5},
  {id:'art',via:'Task board',name:'Schedule the newsletter',blocked:'Waiting for final artwork.'}
];
const incident = {id:'link',via:'Chat',name:'Fix the broken signup link',minutes:10,reason:'Visitors can’t register while the campaign is running.',priority:1};
const get=id=>document.getElementById(id);
const completed=new Set();
function prioritise(inbox,windowMinutes,done) {
  const unique=Array.from(new Map(inbox.map(t=>[t.id,t]).reverse()).values()).reverse();
  const spent=unique.filter(t=>done.has(t.id)).reduce((sum,t)=>sum+t.minutes,0);
  let free=Math.max(0,windowMinutes-spent);
  const plan=[],later=[],blocked=[];
  for(const t of unique.filter(t=>!done.has(t.id)).sort((a,b)=>(a.priority||99)-(b.priority||99))){
    if(t.blocked)blocked.push(t);
    else if(plan.length<3&&free>=t.minutes){plan.push(t);free-=t.minutes}
    else later.push(t);
  }
  return {unique,spent,free,plan,later,blocked};
}
function render(){
  const inbox=get('urgent').checked?[incident,...tasks]:tasks;
  const limit=Number(get('minutes').value);
  const {unique,spent,free,plan,later,blocked}=prioritise(inbox,limit,completed);
  const minutes=plan.reduce((sum,t)=>sum+t.minutes,0);
  get('count').textContent=inbox.length+' inputs · '+unique.length+' tasks';
  get('signals').innerHTML=unique.map(t=>{
    const sources=inbox.filter(x=>x.id===t.id).map(x=>x.via);
    return '<div class="divider"><div class="source">'+sources.join(' + ')+'</div><div class="row"><b>'+t.name+'</b><small>'+(completed.has(t.id)?'Done':t.blocked||t.minutes+' min')+'</small></div>'+(sources.length>1?'<small>Duplicate reminder merged</small>':'')+'</div>';
  }).join('');
  get('capacity').textContent=minutes+' min planned';
  get('meter').innerHTML=plan.map(t=>'<span style="width:'+100*t.minutes/limit+'%"></span>').join('');
  get('plan').textContent=spent>limit?'These completed tasks already exceed this window. Move the meeting later to replan.':spent+' min used · '+free+' min spare · '+later.length+' deferred';
  get('brief').innerHTML=plan.map(t=>'<div class="divider task"><h3>'+t.name+'</h3><button data-id="'+t.id+'" aria-label="Complete '+t.name+'">Done</button><small>'+t.minutes+' min · '+t.reason+'</small></div>').join('')||'<p>No further tasks fit this window.</p>';
  const deferred=later.find(t=>['copy','prep','link'].includes(t.id));
  get('follow').textContent=deferred?deferred.name+' won’t fit. Ask for cover or move the meeting.':get('urgent').checked&&!completed.has('link')?'New blocker. Fix the signup link before the other work.':'No new alert. The launch reminder is already covered.';
  const list=items=>items.map(t=>t.name).join(', ')||'None';
  get('handover').innerHTML='<ul><li><b>Done</b> · '+list(unique.filter(t=>completed.has(t.id)))+'</li><li><b>Still open</b> · '+list([...plan,...later])+'</li><li><b>Waiting</b> · '+list(blocked)+'</li></ul>';
}
get('brief').onclick=e=>{
  const id=e.target.dataset.id;
  if(!id)return;
  completed.add(id);
  if(id==='link')get('urgent').disabled=true;
  render();
};
get('minutes').onchange=get('urgent').onchange=render;
get('reset').onclick=()=>{completed.clear();get('minutes').value='90';get('urgent').checked=false;get('urgent').disabled=false;render()};
render();
