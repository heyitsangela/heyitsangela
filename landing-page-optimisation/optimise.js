'use strict';
const $=id=>document.getElementById(id);
const fields=['sessions','engaged','clicks','signups'];
const scenarios={traffic:[1500,945,90,30],forms:[1200,720,144,18],healthy:[1250,820,160,65],tracking:[1150,650,null,27]};
const periods={week:['1–7 June',1000,580,100,35],life:['4 May – 7 June',6000,3300,540,162]};
const percent=(a,b)=>a===null||!b?null:100*a/b;
function assess([s,e,c,f],[bs,be,bc,bf]){
  if([s,e,c,f].includes(null))return ['Check the missing events','A blank field means the count is unknown. Treating it as zero could send the team after the wrong problem.','Verify the date range and event collection before comparing weeks.'];
  if(!s)return ['Check traffic collection','There are no recorded sessions. Rates are unavailable.','Check whether the page was live and whether visits were recorded.'];
  if(!c)return ['Follow the button click','No clicks were recorded. Check that the button works and that the event fires on mobile and desktop.','Test the button on each device and confirm a click appears in analytics.'];
  if(f/c<bf/bc && f/s<bf/bs && c/s>=bc/bs)return ['Investigate the signup form','The click rate held up, but a smaller share of clickers finished. Try the form on a phone and look for validation errors.','Compare completed signups per click after removing one point of friction. Watch signups per session as well.'];
  if(c/s<bc/bs)return ['Check who arrived first',(s>bs?'Traffic grew, yet the share of sessions with a click fell. ':'The share of sessions with a click fell. ')+'Compare sources and devices. If the mix is stable, test a clearer invitation beside the webinar benefits.','Compare CTA click rate between versions and check that signups per session hold up.'];
  if(f/s>bf/bs)return ['Check whether the gain holds','More sessions ended in a signup. Check whether one unusually strong traffic source explains the change before expanding the campaign.','Compare signup rates within each source over another complete week.'];
  return ['Review the journey','The overall signup rate is flat or lower. Inspect where visitors leave before choosing a page change.','Compare signup rates by device and traffic source with consistent tracking.'];
}
function render(){
  const a=fields.map(id=>$(id).value===''?null:$(id).valueAsNumber);
  const [s,e,c,f]=a;
  const [date,...b]=periods[$('period').value];
  const invalid=fields.some(id=>!$(id).validity.valid);
  const err=invalid?'Use whole counts from 0 to 100 million.':s!==null&&(e>s||c>s||f>s)?'No step can have more sessions than the total.':c!==null&&f>c?'Signups cannot exceed clicks in this sample journey.':'';
  $('errors').textContent=err;
  $('print').disabled=!!err;
  $('results').style.display=err?'none':'';
  if(err)return;
  $('baseline').textContent=date+' · '+b[0].toLocaleString('en-AU')+' sessions · '+b[2]+' clicks · '+b[3]+' signups';
  $('bars').innerHTML=['Engagement','Click rate','Signup rate'].map((name,i)=>{
    const now=percent(a[i+1],s),old=percent(b[i+1],b[0]);
    const delta=now===null?'Unavailable':((now>old?'+':'')+(now-old).toFixed(1)+' pp');
    const bar=(label,v,style)=>'<div class="row"><span>'+label+'</span><b>'+(v===null?'Unavailable':v.toFixed(1)+'%')+'</b></div><div class="track '+style+'"><div style="width:'+(v??0)+'%"></div></div>';
    return '<div class="divider"><div class="row"><h3>'+name+'</h3><span class="delta">'+delta+'</span></div>'+bar('Earlier',old,'')+bar('This week',now,'latest')+'</div>';
  }).join('');
  const [title,detail,test]=assess(a,b);
  $('decision').innerHTML='<strong>My recommendation</strong><h2>'+title+'</h2><p>'+detail+'</p>';
  $('test').textContent=test;
}
function loadWeek(){
  scenarios[$('scenario').value].forEach((value,i)=>$(fields[i]).value=value??'');
  render();
}
fields.forEach(id=>$(id).oninput=render);
$('scenario').onchange=loadWeek;
$('period').onchange=render;
$('reset').onclick=()=>{$('scenario').value='traffic';$('period').value='week';loadWeek()};
$('print').onclick=()=>window.print();
loadWeek();
