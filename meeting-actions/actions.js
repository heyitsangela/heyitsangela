'use strict';
const $=id=>document.getElementById(id);
const tasks={
 copy:{title:'Send the speaker bio',owner:'Alex',due:10},
 brief:{title:'Approve the media brief',owner:'Sam',due:11},
 test:{title:'Test the signup form',owner:'Alex',due:12},
 social:{title:'Prepare social tiles',owner:'Alex',due:15},
 email:{title:'Schedule the launch email',owner:'Sam',due:16}
};
// The source labels model evidence already extracted from a fictional meeting.
const meeting=[
 ['00:38','Alex','I’ll send the speaker bio by Wednesday.','copy','commit'],
 ['01:10','Sam','Maybe we could run a podcast next quarter.',null,'idea'],
 ['02:17','Sam','I’ll approve the media brief on Thursday.','brief','commit'],
 ['03:04','Alex','I’ll test the signup form by Friday.','test','commit'],
 ['04:20','Sam','Alex, could you take the social tiles for Monday?','social','request'],
 ['05:15','Alex','Just confirming I own the signup test.','test','commit'],
 ['06:42','Alex','The speaker bio is in your inbox now.','copy','done'],
 ['07:11','Sam','I’ll schedule the launch email by next Tuesday.','email','commit']
];
const follow=[
 ['00:21','Alex','I tested the form on desktop and mobile. Both signups came through.','test','done'],
 ['01:38','Alex','Yes, I’ll take the tiles for Monday.','social','commit'],
 ['02:12','Sam','I approved the brief yesterday.','brief','done']
];
function groupActions(lines,owner){
 const groups=new Map();
 lines.forEach((line,index)=>{
   const key=line[3], task=tasks[key];
   if(!task||(owner!=='Everyone'&&task.owner!==owner))return;
   if(!groups.has(key))groups.set(key,{...task,key,evidence:[]});
   groups.get(key).evidence.push(index);
 });
 return [...groups.values()].map(t=>{
   const labels=t.evidence.map(i=>lines[i][4]);
   const status=labels.includes('done')?'Completed':labels.includes('commit')?'Open':'Unclear';
   return {...t,status};
 }).sort((a,b)=>Number(a.status==='Completed')-Number(b.status==='Completed')||a.due-b.due);
}
let selected=3;
const reasons={commit:'The speaker explicitly accepts the task.',request:'A request alone doesn’t confirm ownership.',idea:'This is a suggestion. Nobody made a commitment.',done:'The speaker confirms the work is complete.'};
function focusQuote(i){
 const lines=$('friday').checked?meeting.concat(follow):meeting;
 selected=i;
 const line=lines[i];
 document.querySelectorAll('.quote').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.i)===i)));
 $('evidence').innerHTML='<b>'+(i<meeting.length?'Tuesday':'Friday')+' · '+line[0]+' · '+line[1]+'</b><p>“'+line[2]+'”</p><p>'+reasons[line[4]]+'</p>';
}
function draw(){
 const lines=$('friday').checked?meeting.concat(follow):meeting;
 const items=groupActions(lines,$('owner').value);
 const visible=items.filter(t=>$('completed').checked||t.status!=='Completed');
 $('counts').innerHTML=['Open','Unclear','Completed'].map(state=>'<span><b>'+items.filter(t=>t.status===state).length+'</b>'+state+'</span>').join('');
 $('transcript').innerHTML=lines.map(([time,who,text],i)=>(i===meeting.length?'<h3>Friday · 12 June</h3>':'')+'<button class="quote" data-i="'+i+'"><time>'+time+'</time><b>'+who+'</b><br>'+text+'</button>').join('');
 $('list').innerHTML=visible.map(t=>{
   const refs=t.evidence.map(i=>'<button data-i="'+i+'">'+(i<meeting.length?'Tue ':'Fri ')+lines[i][0]+'</button>').join(' ');
   return '<div class="divider"><div class="row"><small>'+t.owner+' · '+(t.status==='Unclear'?'Proposed ':'Due ')+t.due+' June</small><span class="tag '+t.status.toLowerCase()+'">'+t.status+'</span></div><h3>'+t.title+'</h3><small>'+({Open:'Accepted. No completion evidence yet.',Unclear:'Confirm ownership before assigning.',Completed:'Completion confirmed in the transcript.'})[t.status]+'</small>'+refs+'</div>';
 }).join('')||'<p>No tasks match this view.</p>';
 $('excluded').textContent='Repeated mentions are grouped. The podcast idea has no owner.'+($('completed').checked?'':' Completed tasks are hidden.');
 focusQuote(visible[0]?.evidence.at(-1)??1);
}
$('transcript').onclick=e=>{const b=e.target.closest('button');if(b)focusQuote(Number(b.dataset.i))};
$('list').onclick=e=>{
 if(!e.target.matches('button'))return;
 focusQuote(Number(e.target.dataset.i));
 $('evidence').scrollIntoView({block:'nearest'});
};
for(const id of ['friday','completed','owner'])$(id).onchange=draw;
$('reset').onclick=()=>{$('owner').value='Alex';$('friday').checked=false;$('completed').checked=true;draw()};
draw();
