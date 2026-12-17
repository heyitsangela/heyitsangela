import assert from 'node:assert/strict';
const base = process.env.STEADY_TEST_URL || 'http://127.0.0.1:8787';
let cookie;
async function get(actor='maya', target) {
  const r = await fetch(`${base}/api/demo?actor=${actor}${target ? `&profile=${target}`:''}`, {headers:cookie ? {cookie}: {}});
  if (!cookie) cookie = r.headers.get('set-cookie')?.split(';')[0];
  return {status:r.status, data:await r.json()};
}
async function post(actor, action, input={}, expected=200) {
  const r=await fetch(`${base}/api/demo`, {method:'POST',headers:{cookie,'Content-Type':'application/json',Origin:base},body:JSON.stringify({actor,action,...input})});
  const data=await r.json(); assert.equal(r.status,expected,JSON.stringify(data)); return data;
}
const initial=await get(); assert.equal(initial.status,200); assert.equal(initial.data.discovery.length,2);
await post('maya','reset');
const matched=await post('maya','interest',{target:'noah'}); assert(matched.matches.some(m=>m.partner.id==='noah'));
await post('maya','send',{target:'noah',text:'Persisted demo hello'});
assert((await get('noah')).data.matches[0].messages.some(m=>m.text==='Persisted demo hello'));
await post('maya','samplePhoto',{target:'noah'},403);
await post('noah','mediaConsent',{target:'maya',allow:true});
await post('maya','samplePhoto',{target:'noah'});
await post('noah','mediaConsent',{target:'maya',allow:false});
await post('maya','samplePhoto',{target:'noah'},403);
await Promise.all([post('maya','send',{target:'noah',text:'Concurrent one'}),post('noah','send',{target:'maya',text:'Concurrent two'})]);
assert.equal((await get()).data.matches.find(m=>m.partner.id==='noah').messages.length,4);
const reported=await post('maya','report',{target:'noah',category:'Harassment or threats',detail:'Synthetic HTTP test',alsoBlock:true});
const caseId=reported.cases[0].id; assert.equal(reported.matches.some(m=>m.partner.id==='noah'),false);
assert.equal((await get('maya','noah')).status,403); assert.equal((await get('noah','maya')).status,403);
await post('noah','send',{target:'maya',text:'Blocked'},403);
const mod=(await get('moderator')).data; assert.equal(mod.cases[0].context.length,4);
await post('moderator','moderate',{caseId,command:'review'});
await post('moderator','moderate',{caseId,command:'update',note:'Persistent case update'});
const refreshed=(await get()).data; assert(refreshed.cases[0].timeline.some(t=>t.detail==='Persistent case update')); assert(!('context' in refreshed.cases[0]));
const firstCookie=cookie; cookie=undefined; const separate=await get(); assert.notEqual(cookie,firstCookie); assert.equal(separate.data.cases.length,0); assert.equal(separate.data.blocks.length,0);
cookie=firstCookie;
const forbidden=await fetch(`${base}/api/demo`,{method:'POST',headers:{cookie,'Content-Type':'application/json',Origin:'https://unrelated.example'},body:JSON.stringify({actor:'maya',action:'reset'})}); assert.equal(forbidden.status,403);
await post('maya','reset');
console.log('HTTP smoke passed: persistence, mutual chat, consent, concurrent writes, two-way blocking, preserved reports, moderator updates, browser isolation, origin enforcement.');
