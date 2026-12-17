import test from 'node:test';
import assert from 'node:assert/strict';
import { seed, act, snapshot, readProfile, profile, canInteract, deliverPending } from '../lib/model.ts';
const names = (s, who = 'maya') => snapshot(s, who).discovery.map(p => p.id);
const send = (s, actor, target, text = 'Hello there') => act(s, actor, 'send', { target, text });

test('discovery honours preferences, excludes existing matches and never invents people', () => {
 const s = seed(); assert.deepEqual(names(s), ['noah', 'daniel']);
 act(s, 'maya', 'preferences', { prefs: { ...profile(s, 'maya').prefs, verifiedOnly: true } });
 assert.deepEqual(names(s), ['noah']);
});
test('an exhausted pool does not silently widen age or gender preferences', () => {
 const s = seed(); act(s, 'maya', 'pass', { target: 'noah' }); act(s, 'maya', 'pass', { target: 'daniel' });
 assert.deepEqual(names(JSON.parse(JSON.stringify(s))), []); assert.equal(profile(s, 'maya').prefs.max, 48);
});
test('adult age range can include a compatible member over 50', () => {
 const s = seed(); act(s, 'maya', 'preferences', { prefs: { ...profile(s, 'maya').prefs, min: 50, max: 65 } }); assert.deepEqual(names(s), ['mark']);
});
test('one-sided interest does not create chat; mutual interest does', () => {
 const s = seed(); act(s, 'maya', 'interest', { target: 'daniel' }); assert.throws(() => send(s, 'maya', 'daniel'));
 act(s, 'daniel', 'interest', { target: 'maya' }); send(s, 'maya', 'daniel'); assert.equal(snapshot(s, 'daniel').matches.find(m => m.partner.id === 'maya').messages.length, 1);
});
test('blocking denies both-sided discovery, direct reads, likes and contact', () => {
 const s = seed(); act(s, 'maya', 'block', { target: 'elliot' });
 for (const [a,b] of [['maya','elliot'],['elliot','maya']]) { assert.throws(() => readProfile(s,a,b)); assert.throws(() => send(s,a,b)); assert.throws(() => act(s,a,'interest',{target:b})); assert(!snapshot(s,a).matches.some(m=>m.partner.id===b)); }
});
test('profile edits and verification changes cannot override a block', () => {
 const s = seed(); act(s,'maya','block',{target:'daniel'}); act(s,'daniel','profile',{name:'A different name',bio:'Changed photo and text'}); act(s,'daniel','verify');
 assert(!names(s).includes('daniel')); assert.throws(()=>readProfile(s,'daniel','maya'));
});
test('confirmed replacement identities inherit the block without blocking unrelated accounts', () => {
 const s = seed(); act(s,'maya','block',{target:'daniel'}); act(s,'moderator','replacement');
 assert.throws(()=>readProfile(s,'maya','daniel-new')); assert.throws(()=>readProfile(s,'daniel-new','maya')); assert(names(s).includes('noah'));
});
test('only the blocker can remove their own block and it never restores a match', () => {
 const s = seed(); act(s,'maya','block',{target:'elliot'}); const key=snapshot(s,'maya').blocks[0].key;
 act(s,'elliot','unblock',{key}); assert.throws(()=>readProfile(s,'elliot','maya'));
 act(s,'maya','unblock',{key}); assert.equal(snapshot(s,'maya').matches.length,0); assert.throws(()=>send(s,'maya','elliot'));
});
test('pass review does not remove a block and unmatch preserves reporting context', () => {
 const s = seed(); act(s,'maya','unmatch',{target:'elliot'}); assert.throws(()=>send(s,'elliot','maya')); assert(!names(s).includes('elliot'));
 act(s,'maya','report',{target:'elliot',category:'Something else',detail:'Fictional concern',alsoBlock:false}); assert.equal(s.cases[0].context.length,1);
 act(s,'maya','block',{target:'noah'}); act(s,'maya','restorePass',{target:'noah'}); assert(!names(s).includes('noah'));
});
test('pause prevents discovery and new likes but preserves existing conversations', () => {
 const s = seed(); act(s,'maya','pause'); assert.deepEqual(names(s),[]); assert(!names(s,'noah').includes('maya')); assert.throws(()=>act(s,'noah','interest',{target:'maya'})); send(s,'maya','elliot');
});
test('media requires the recipient’s revocable permission', () => {
 const s=seed(); assert.throws(()=>act(s,'maya','samplePhoto',{target:'elliot'}));
 act(s,'maya','mediaConsent',{target:'elliot',allow:true}); assert.throws(()=>act(s,'maya','samplePhoto',{target:'elliot'}));
 act(s,'elliot','samplePhoto',{target:'maya'}); act(s,'maya','mediaConsent',{target:'elliot',allow:false}); assert.throws(()=>act(s,'elliot','samplePhoto',{target:'maya'}));
});
test('reports need no narrative or police report; context and case updates are persisted', () => {
 const s=seed(); act(s,'maya','report',{target:'elliot',category:'Harassment or threats',alsoBlock:true});
 const c=s.cases[0]; assert.equal(c.context.length,1); assert.equal(c.status,'Received'); assert.equal(snapshot(s,'elliot').cases.length,0);
 assert(!('context' in snapshot(s,'maya').cases[0])); assert(!('target' in snapshot(s,'maya').cases[0]));
 act(s,'moderator','moderate',{caseId:c.id,command:'review'}); act(s,'moderator','moderate',{caseId:c.id,command:'update',note:'A specific update'});
 assert.equal(snapshot(JSON.parse(JSON.stringify(s)),'maya').cases[0].timeline.at(-1).detail,'A specific update');
});
test('moderation suspension is immediately enforced and the decision can be appealed', () => {
 const s=seed(); act(s,'maya','report',{target:'noah',category:'Fake profile or scam',alsoBlock:false});
 const caseId=s.cases[0].id; act(s,'moderator','moderate',{caseId,command:'suspend'}); assert(!names(s).includes('noah')); assert.throws(()=>readProfile(s,'noah','maya'));
 act(s,'maya','appeal',{caseId}); assert.equal(s.cases[0].status,'Appeal requested'); assert.equal(s.audit.length,1);
});
test('queued notification delivery rechecks a later block', () => {
 const s=seed(); act(s,'maya','interest',{target:'noah'}); assert.equal(s.notifications.length,1); act(s,'maya','block',{target:'noah'}); assert.deepEqual(deliverPending(s),[]);
});
test('invalid preferences, underage candidates, and ordinary-user moderation are rejected', () => {
 const s=seed(); assert.throws(()=>act(s,'maya','preferences',{prefs:{...profile(s,'maya').prefs,min:17}})); profile(s,'noah').age=17; assert(!names(s).includes('noah'));
 assert.throws(()=>act(s,'maya','moderate',{caseId:'ST-1001',command:'suspend'}));
});
test('public profiles expose no enforcement identity, and reset gives an independent fresh state', () => {
 const s=seed(); assert(!('person' in readProfile(s,'maya','noah'))); act(s,'maya','block',{target:'noah'}); const next=act(s,'maya','reset'); assert(names(next).includes('noah')); assert(!names(s).includes('noah'));
});
