export type Prefs = { min: number; max: number; radius: number; gender: string; intention: string; verifiedOnly: boolean };
export type Profile = { id: string; person: string; name: string; age: number; gender: string; pronouns: string; job: string; suburb: string; distance: number; intention: string; interests: string[]; bio: string; prompt: string; answer: string; photo: number; verified: boolean; paused: boolean; active: boolean; suspended: boolean; prefs: Prefs };
export type Message = { id: string; sender: string; text: string; kind: 'text' | 'image'; at: string };
export type Match = { id: string; people: string[]; active: boolean; messages: Message[]; media: string[] };
export type Case = { id: string; reporter: string; target: string; targetName: string; category: string; detail: string; status: string; severity: string; context: Message[]; timeline: { label: string; detail: string; at: string }[] };
export type State = { profiles: Profile[]; likes: string[]; passes: string[]; blocks: { id: string; by: string; person: string; name: string; at: string }[]; ended: string[]; matches: Match[]; cases: Case[]; notifications: { id: string; from: string; to: string; text: string; delivered: boolean }[]; audit: { text: string; at: string }[] };

const pref = (gender = 'Women', min = 28, max = 50): Prefs => ({ min, max, radius: 20, gender, intention: 'Long-term relationship', verifiedOnly: false });
const stamp = () => new Date().toISOString();
const id = () => crypto.randomUUID();
export const pair = (a: string, b: string) => [a, b].sort().join(':');
const edge = (a: string, b: string) => `${a}:${b}`;
export class RuleError extends Error { status: number; constructor(message: string, status = 400) { super(message); this.status = status; } }
function requireRule(ok: unknown, message: string, status = 400): asserts ok { if (!ok) throw new RuleError(message, status); }

export function seed(): State {
  const specs: Partial<Profile>[] = [
    { id: 'maya', name: 'Maya', age: 36, gender: 'Woman', pronouns: 'she / her', job: 'Creative producer', suburb: 'Brunswick', distance: 0, photo: 3, interests: ['Bookshops', 'Sunday walks', 'Good coffee'], bio: 'I usually leave a bookshop with more than I meant to buy. I like cooking for friends and finding a good place for dessert.', prompt: 'A small thing that makes my day', answer: 'When a dog comes over to say hello while I’m waiting for my coffee.', prefs: pref('Men', 32, 48) },
    { id: 'noah', name: 'Noah', age: 42, gender: 'Man', pronouns: 'he / him', job: 'Product designer', suburb: 'Fitzroy', distance: 5, photo: 1, interests: ['Bookshops', 'Sunday walks', 'Cooking'], bio: 'I’m learning to make pasta and could use an honest taste tester. On weekends I’m usually looking for a bookshop I haven’t been to.', prompt: 'My kind of Sunday', answer: 'I’d get a coffee, spend too long in a bookshop and cook something new for dinner.' },
    { id: 'daniel', name: 'Daniel', age: 35, gender: 'Man', pronouns: 'he / him', job: 'Landscape architect', suburb: 'Carlton', distance: 3, photo: 2, verified: false, interests: ['Good coffee', 'Live music', 'Hiking'], bio: 'I spend a lot of weekends hiking or seeing live music. I’m usually the one bringing enough snacks for everyone.', prompt: 'We’ll get along if', answer: 'You don’t mind a terrible pun and you’re happy to get a bit lost on a walk.' },
    { id: 'elliot', name: 'Elliot', age: 38, gender: 'Man', pronouns: 'he / him', job: 'Secondary teacher', suburb: 'Northcote', distance: 4, photo: 0, interests: ['Sunday walks', 'Good coffee', 'Film'], bio: 'I teach during the week and like having friends over for dinner at the weekend. I’m looking for someone I can have a good laugh with.', prompt: 'I’m looking for', answer: 'Someone kind who’s interested in other people and can make me laugh on an ordinary Tuesday.' },
    { id: 'helena', name: 'Helena', age: 56, gender: 'Woman', pronouns: 'she / her', job: 'Gallery director', suburb: 'Clifton Hill', distance: 6, photo: 4, interests: ['Art', 'Bookshops', 'Sunday walks'], bio: 'I enjoy a long lunch and will happily book a last-minute theatre ticket. I’d like to meet someone who enjoys getting out and trying things.', prompt: 'A perfect first date', answer: 'A wander around a gallery, then a coffee somewhere we can hear each other talk.', prefs: pref('Men', 48, 68) },
    { id: 'mark', name: 'Mark', age: 58, gender: 'Man', pronouns: 'he / him', job: 'Architect', suburb: 'Richmond', distance: 9, photo: 5, interests: ['Art', 'Cooking', 'Hiking'], bio: 'I like cooking for friends and heading out for a walk most weekends. I’d love someone to join me, especially if they know a good track.', prompt: 'Something I’d love to share', answer: 'A weekend away with a good walk and somewhere nice to eat afterwards.', prefs: pref('Women', 32, 68) },
  ];
  const profiles = specs.map(s => ({ person: s.id!, intention: 'Long-term relationship', verified: true, paused: false, active: true, suspended: false, prefs: pref(), ...s } as Profile));
  const at = stamp();
  return {
    profiles, likes: [edge('noah', 'maya')], passes: [], blocks: [], ended: [],
    matches: [{ id: pair('maya', 'elliot'), people: ['maya', 'elliot'], active: true, media: [], messages: [
      { id: 'welcome-1', sender: 'elliot', text: 'Maya, coffee plus a bookshop? I’m sold. Which spot deserves our Sunday?', kind: 'text', at },
    ] }],
    cases: [], notifications: [], audit: [],
  };
}

export const profile = (s: State, who: string) => s.profiles.find(p => p.id === who);
export function blocked(s: State, a: Profile, b: Profile) { return s.blocks.some(x => (x.by === a.person && x.person === b.person) || (x.by === b.person && x.person === a.person)); }
export function canInteract(s: State, a?: Profile, b?: Profile) { return !!(a && b && a.age >= 18 && b.age >= 18 && a.id !== b.id && a.person !== b.person && a.active && b.active && !a.suspended && !b.suspended && !blocked(s, a, b)); }
function accepts(a: Profile, b: Profile) {
  return b.age >= 18 && b.age >= a.prefs.min && b.age <= a.prefs.max && Math.abs(a.distance - b.distance) <= a.prefs.radius
    && (a.prefs.gender === 'Everyone' || (a.prefs.gender === 'Men' ? b.gender === 'Man' : a.prefs.gender === 'Women' ? b.gender === 'Woman' : b.gender === 'Non-binary'))
    && (a.prefs.intention === 'Open to exploring' || a.prefs.intention === b.intention) && (!a.prefs.verifiedOnly || b.verified);
}
export function discoverable(s: State, a: Profile, b: Profile) { return canInteract(s, a, b) && !a.paused && !b.paused && accepts(a, b) && accepts(b, a) && !s.ended.includes(pair(a.person, b.person)) && !s.passes.includes(edge(a.person, b.person)) && !s.passes.includes(edge(b.person, a.person)); }
export function matchAllowed(s: State, a: Profile, b: Profile) { return discoverable(s, a, b) && !s.matches.some(m => m.active && m.id === pair(a.person, b.person)); }
const previousDemoCopy: Record<string, string> = {
  "Bookshop detours. Big questions. Dessert? Always yes.": "I usually leave a bookshop with more than I meant to buy. I like cooking for friends and finding a good place for dessert.",
  "Great coffee. A sharp question. Any dog choosing me as their new best friend.": "When a dog comes over to say hello while I’m waiting for my coffee.",
  "Design brain. Pasta ambitions. Will absolutely turn a quick bookshop stop into an afternoon.": "I’m learning to make pasta and could use an honest taste tester. On weekends I’m usually looking for a bookshop I haven’t been to.",
  "Coffee first. Bookshop next. Pasta experiment later. Want in?": "I’d get a coffee, spend too long in a bookshop and cook something new for dinner.",
  "Good gigs. Long hikes. Elite snack planning. I’ve got the trail mix; you pick the track.": "I spend a lot of weekends hiking or seeing live music. I’m usually the one bringing enough snacks for everyone.",
  "You rate a terrible pun. You take the scenic route. You never forget the snacks.": "You don’t mind a terrible pun and you’re happy to get a bit lost on a walk.",
  "Great listener. Ambitious cook. Strong opinions about movie-night snacks. Tell me yours.": "I teach during the week and like having friends over for dinner at the weekend. I’m looking for someone I can have a good laugh with.",
  "Kind heart. Curious mind. Can make me laugh in the supermarket queue.": "Someone kind who’s interested in other people and can make me laugh on an ordinary Tuesday.",
  "Gallery days. Long lunches. Last-minute theatre tickets. Life’s good. Fancy making it even better?": "I enjoy a long lunch and will happily book a last-minute theatre ticket. I’d like to meet someone who enjoys getting out and trying things.",
  "Pick a gallery. Debate the art. Find great coffee. See where the conversation goes.": "A wander around a gallery, then a coffee somewhere we can hear each other talk.",
  "Weekend hiker. Dinner-party cook. Here for good company and plans worth clearing the calendar for.": "I like cooking for friends and heading out for a walk most weekends. I’d love someone to join me, especially if they know a good track.",
  "A mountain escape. A proper feast. Your best story. I’ll bring mine.": "A weekend away with a good walk and somewhere nice to eat afterwards."
};
function visibleProfile(p: Profile) { const { person, prefs, ...visible } = p; return { ...visible, bio: previousDemoCopy[visible.bio] ?? visible.bio, answer: previousDemoCopy[visible.answer] ?? visible.answer }; }
function currentMatch(s: State, a: Profile, target: string) { const b = profile(s, target); return b && canInteract(s, a, b) ? s.matches.find(m => m.active && m.id === pair(a.person, b.person)) : undefined; }

export function snapshot(s: State, actor: string) {
  const actors = s.profiles.filter(p => p.id !== 'daniel-new' || p.active).map(p => ({ id: p.id, name: p.name, photo: p.photo }));
  if (actor === 'moderator') return { actor, actors, moderator: true, cases: s.cases, audit: s.audit, accounts: s.profiles.map(p => ({ id: p.id, name: p.name, suspended: p.suspended, active: p.active })), matches: [], discovery: [], likes: [], passed: [], blocks: [] };
  const a = profile(s, actor); requireRule(a, 'Choose a demo account.', 401);
  const seen = new Set<string>();
  const discovery = s.profiles.filter(b => {
    if (!matchAllowed(s, a, b) || s.likes.includes(edge(a.person, b.person)) || seen.has(b.person)) return false;
    seen.add(b.person); return true;
  }).map(b => ({ ...visibleProfile(b), shared: b.interests.filter(t => a.interests.includes(t)) }));
  const matches = s.matches.filter(m => m.active && m.people.includes(a.person)).flatMap(m => {
    const b = s.profiles.find(p => p.person === m.people.find(x => x !== a.person) && p.active);
    if (!b || !canInteract(s, a, b)) return [];
    return [{ ...m, partner: visibleProfile(b), canSendMedia: m.media.includes(b.person), allowsMedia: m.media.includes(a.person) }];
  });
  const likes = s.profiles.filter(b => s.likes.includes(edge(b.person, a.person)) && matchAllowed(s, a, b)).map(visibleProfile);
  const passed = s.profiles.filter(b => s.passes.includes(edge(a.person, b.person)) && canInteract(s, a, b)).map(visibleProfile);
  const cases = s.cases.filter(c => c.reporter === a.person).map(({ context, reporter, target, ...c }) => c);
  return { actor, actors, moderator: false, me: { ...visibleProfile(a), prefs: a.prefs }, discovery, matches, likes, passed, cases, blocks: s.blocks.filter(b => b.by === a.person).map(b => ({ name: b.name, at: b.at, key: b.id })), audit: [] };
}

export function readProfile(s: State, actor: string, target: string) {
  const a = profile(s, actor), b = profile(s, target);
  requireRule(a && b && canInteract(s, a, b) && (discoverable(s, a, b) || currentMatch(s, a, target)), 'This profile is not available.', 403);
  return visibleProfile(b!);
}

export function act(s: State, actor: string, action: string, input: any = {}) {
  if (action === 'reset') return seed();
  if (actor === 'moderator') {
    if (action === 'replacement') {
      let p = profile(s, 'daniel-new');
      if (!p) { p = { ...structuredClone(profile(s, 'daniel')!), id: 'daniel-new', name: 'Daniel', bio: 'A synthetic replacement account linked to the same demo identity.', active: true }; s.profiles.push(p); }
      p.active = true; profile(s, 'daniel')!.active = false;
      s.audit.unshift({ text: 'Created a synthetic replacement account with a confirmed identity link. Existing blocks remain in force.', at: stamp() });
      return s;
    }
    requireRule(action === 'moderate', 'That moderator action is not available.');
    const c = s.cases.find(c => c.id === input.caseId); requireRule(c, 'Case not found.', 404);
    const target = s.profiles.find(p => p.person === c.target && p.active);
    const commands: Record<string, { status: string; label: string; detail: string }> = {
      review: { status: 'Under review', label: 'Review started', detail: 'Your demo case is under review. Follow the next update here.' },
      update: { status: c.status, label: 'Update from the review team', detail: String(input.note || '').trim().slice(0, 1500) },
      suspend: { status: 'Action taken', label: 'Action taken', detail: 'The reported demo account has been suspended from discovery and contact. Your personal block remains in place.' },
      close: { status: 'Closed', label: 'Review completed', detail: String(input.note || '').trim().slice(0, 1500) || 'This demo review is complete. You can request an appeal, and your personal block remains in place.' },
    };
    const cmd = commands[input.command]; requireRule(cmd, 'Choose a review action.'); requireRule(cmd.detail, 'Add an update before sending it.');
    if (input.command === 'suspend' && target) s.profiles.filter(p => p.person === target.person).forEach(p => { p.suspended = true; });
    c.status = cmd.status; c.timeline.push({ label: cmd.label, detail: cmd.detail, at: stamp() });
    s.audit.unshift({ text: `${c.id}: ${cmd.label}`, at: stamp() }); return s;
  }
  const a = profile(s, actor); requireRule(a, 'Choose a demo account.', 401);
  if (action === 'pause') { a.paused = !a.paused; return s; }
  if (action === 'leave') { a.active = false; a.paused = true; return s; }
  if (action === 'return') { a.active = true; a.paused = false; return s; }
  if (action === 'verify') { requireRule(a.active && !a.suspended, 'This account cannot complete a check.'); a.verified = true; return s; }
  if (action === 'preferences') {
    const p = input.prefs; requireRule(p && Number.isInteger(p.min) && Number.isInteger(p.max) && p.min >= 18 && p.max <= 100 && p.min <= p.max, 'Choose a valid adult age range.');
    requireRule([5, 10, 20, 50].includes(p.radius) && ['Men', 'Women', 'Everyone', 'Non-binary people'].includes(p.gender) && ['Long-term relationship', 'Open to exploring'].includes(p.intention) && typeof p.verifiedOnly === 'boolean', 'Check your preferences.');
    a.prefs = p; return s;
  }
  if (action === 'profile') {
    const name = String(input.name || '').trim(), bio = String(input.bio || '').trim();
    requireRule(name.length >= 1 && name.length <= 40 && bio.length <= 600, 'Use a name up to 40 characters and a bio up to 600.');
    a.name = name; a.bio = bio; return s;
  }
  if (action === 'unblock') { s.blocks = s.blocks.filter(b => !(b.by === a.person && b.id === input.key)); return s; }
  if (action === 'appeal') { const c = s.cases.find(c => c.id === input.caseId && c.reporter === a.person); requireRule(c, 'Case not found.', 404); requireRule(['Closed', 'Action taken'].includes(c.status), 'This case is already open.'); c.status = 'Appeal requested'; c.timeline.push({ label: 'Appeal requested', detail: 'Another review requested. Your demo case is back in the queue.', at: stamp() }); return s; }
  const b = profile(s, input.target); requireRule(b && b.person !== a.person, 'Choose another profile.');
  if (action === 'block') {
    requireRule(a.active, 'Return to the demo first.');
    if (!s.blocks.some(x => x.by === a.person && x.person === b.person)) s.blocks.push({ id: id(), by: a.person, person: b.person, name: b.name, at: stamp() });
    s.matches.filter(m => m.id === pair(a.person, b.person)).forEach(m => { m.active = false; m.media = []; });
    s.likes = s.likes.filter(x => x !== edge(a.person, b.person) && x !== edge(b.person, a.person));
    s.notifications = s.notifications.filter(n => !(n.to === a.person && n.from === b.person) && !(n.to === b.person && n.from === a.person)); return s;
  }
  if (action === 'report') {
    requireRule(a.active && !a.suspended, 'This account cannot submit a report.');
    const categories = ['Harassment or threats', 'Unwanted sexual content', 'Fake profile or scam', 'Blocked person returned', 'Something else'];
    requireRule(categories.includes(input.category), 'Choose a report category.');
    const context = s.matches.find(m => m.id === pair(a.person, b.person))?.messages || [];
    const at = stamp(), c: Case = { id: `ST-${1001 + s.cases.length}`, reporter: a.person, target: b.person, targetName: b.name, category: input.category, detail: String(input.detail || '').trim().slice(0, 2000), status: 'Received', severity: input.category === 'Harassment or threats' ? 'Priority review' : 'Standard review', context: structuredClone(context), timeline: [{ label: 'Report received', detail: 'Report saved. Switch to Moderator to try the review. This is a demo; no real support team is notified.', at }] };
    s.cases.push(c); if (input.alsoBlock) act(s, actor, 'block', { target: b.id }); return s;
  }
  if (action === 'restorePass') { s.passes = s.passes.filter(x => x !== edge(a.person, b.person)); return s; }
  if (action === 'unmatch') { const m = currentMatch(s, a, b.id); requireRule(m, 'This connection has ended.', 403); m.active = false; m.media = []; const key = pair(a.person, b.person); if (!s.ended.includes(key)) s.ended.push(key); return s; }
  if (action === 'send' || action === 'mediaConsent' || action === 'samplePhoto') {
    const m = currentMatch(s, a, b.id); requireRule(m, 'You need an active mutual match to contact this person.', 403);
    if (action === 'mediaConsent') { m.media = m.media.filter(x => x !== a.person); if (input.allow === true) m.media.push(a.person); return s; }
    if (action === 'samplePhoto') { requireRule(m.media.includes(b.person), 'This person has not agreed to receive photos.', 403); m.messages.push({ id: id(), sender: a.person, text: 'Coffee worth sending a photo of.', kind: 'image', at: stamp() }); return s; }
    const text = String(input.text || '').trim(); requireRule(text.length > 0 && text.length <= 2000, 'Write a message of up to 2,000 characters.');
    m.messages.push({ id: id(), sender: a.person, text, kind: 'text', at: stamp() }); return s;
  }
  if (action === 'pass') { requireRule(discoverable(s, a, b), 'This profile is no longer available.', 403); if (!s.passes.includes(edge(a.person, b.person))) s.passes.push(edge(a.person, b.person)); return s; }
  if (action === 'interest') {
    requireRule(matchAllowed(s, a, b), 'This introduction is no longer available.', 403);
    if (!s.likes.includes(edge(a.person, b.person))) s.likes.push(edge(a.person, b.person));
    if (s.likes.includes(edge(b.person, a.person))) {
      s.matches.push({ id: pair(a.person, b.person), people: [a.person, b.person], active: true, messages: [], media: [] });
      s.notifications.push({ id: id(), from: a.person, to: b.person, text: 'A new mutual connection', delivered: false });
    }
    return s;
  }
  throw new RuleError('That action is not available.');
}

export function deliverPending(s: State) { s.notifications = s.notifications.filter(n => canInteract(s, s.profiles.find(p => p.person === n.from && p.active), s.profiles.find(p => p.person === n.to && p.active))); s.notifications.forEach(n => { n.delivered = true; }); return s.notifications; }
