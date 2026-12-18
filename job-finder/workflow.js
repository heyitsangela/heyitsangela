// Browser adapters for the original sample n8n Code nodes.
function step1($input,$){
return [{ json: { runId: 'example-' + Date.now(), startedAt: new Date().toISOString() } }];
}
function step2($input,$){
// Portfolio fixtures. Every company and role is fictional.
const context = $input.first().json;
const rows = [
  { id: 'A', company: 'Kite & Quill', role: 'Content Lead', status: 'open', location: 'confirmed' },
  { id: 'A', company: 'Kite & Quill', role: 'Content Lead', status: 'open', location: 'confirmed' },
  { id: 'B', company: 'Pencil Orchard', role: 'Launch Manager', status: 'declined', location: 'confirmed' },
  { id: 'C', company: 'Tea Tin Systems', role: 'Campaign Lead', status: 'open', location: 'pending' },
  { id: 'D', company: 'Weekday Loom', role: 'Marketing Lead', status: 'applied', location: 'confirmed' },
  { id: 'E', company: 'Quartz Parrot', role: 'Events Lead', status: 'hold', location: 'confirmed' }
];
const collectionSummary = { collected: rows.length, rows };
const receipt = JSON.stringify({ context, collectionSummary });
return [{ json: { values: [[context.runId, receipt]] } }];
}
function step3($input,$){
/* lz-string 1.5.0 — MIT License

Copyright (c) 2013 pieroxy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
var LZString=function(){var r=String.fromCharCode,o="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",n="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$",e={};function t(r,o){if(!e[r]){e[r]={};for(var n=0;n<r.length;n++)e[r][r.charAt(n)]=n}return e[r][o]}var i={compressToBase64:function(r){if(null==r)return"";var n=i._compress(r,6,function(r){return o.charAt(r)});switch(n.length%4){default:case 0:return n;case 1:return n+"===";case 2:return n+"==";case 3:return n+"="}},decompressFromBase64:function(r){return null==r?"":""==r?null:i._decompress(r.length,32,function(n){return t(o,r.charAt(n))})},compressToUTF16:function(o){return null==o?"":i._compress(o,15,function(o){return r(o+32)})+" "},decompressFromUTF16:function(r){return null==r?"":""==r?null:i._decompress(r.length,16384,function(o){return r.charCodeAt(o)-32})},compressToUint8Array:function(r){for(var o=i.compress(r),n=new Uint8Array(2*o.length),e=0,t=o.length;e<t;e++){var s=o.charCodeAt(e);n[2*e]=s>>>8,n[2*e+1]=s%256}return n},decompressFromUint8Array:function(o){if(null==o)return i.decompress(o);for(var n=new Array(o.length/2),e=0,t=n.length;e<t;e++)n[e]=256*o[2*e]+o[2*e+1];var s=[];return n.forEach(function(o){s.push(r(o))}),i.decompress(s.join(""))},compressToEncodedURIComponent:function(r){return null==r?"":i._compress(r,6,function(r){return n.charAt(r)})},decompressFromEncodedURIComponent:function(r){return null==r?"":""==r?null:(r=r.replace(/ /g,"+"),i._decompress(r.length,32,function(o){return t(n,r.charAt(o))}))},compress:function(o){return i._compress(o,16,function(o){return r(o)})},_compress:function(r,o,n){if(null==r)return"";var e,t,i,s={},u={},a="",p="",c="",l=2,f=3,h=2,d=[],m=0,v=0;for(i=0;i<r.length;i+=1)if(a=r.charAt(i),Object.prototype.hasOwnProperty.call(s,a)||(s[a]=f++,u[a]=!0),p=c+a,Object.prototype.hasOwnProperty.call(s,p))c=p;else{if(Object.prototype.hasOwnProperty.call(u,c)){if(c.charCodeAt(0)<256){for(e=0;e<h;e++)m<<=1,v==o-1?(v=0,d.push(n(m)),m=0):v++;for(t=c.charCodeAt(0),e=0;e<8;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}else{for(t=1,e=0;e<h;e++)m=m<<1|t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t=0;for(t=c.charCodeAt(0),e=0;e<16;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}0==--l&&(l=Math.pow(2,h),h++),delete u[c]}else for(t=s[c],e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;0==--l&&(l=Math.pow(2,h),h++),s[p]=f++,c=String(a)}if(""!==c){if(Object.prototype.hasOwnProperty.call(u,c)){if(c.charCodeAt(0)<256){for(e=0;e<h;e++)m<<=1,v==o-1?(v=0,d.push(n(m)),m=0):v++;for(t=c.charCodeAt(0),e=0;e<8;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}else{for(t=1,e=0;e<h;e++)m=m<<1|t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t=0;for(t=c.charCodeAt(0),e=0;e<16;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}0==--l&&(l=Math.pow(2,h),h++),delete u[c]}else for(t=s[c],e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;0==--l&&(l=Math.pow(2,h),h++)}for(t=2,e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;for(;;){if(m<<=1,v==o-1){d.push(n(m));break}v++}return d.join("")},decompress:function(r){return null==r?"":""==r?null:i._decompress(r.length,32768,function(o){return r.charCodeAt(o)})},_decompress:function(o,n,e){var t,i,s,u,a,p,c,l=[],f=4,h=4,d=3,m="",v=[],g={val:e(0),position:n,index:1};for(t=0;t<3;t+=1)l[t]=t;for(s=0,a=Math.pow(2,2),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;switch(s){case 0:for(s=0,a=Math.pow(2,8),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;c=r(s);break;case 1:for(s=0,a=Math.pow(2,16),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;c=r(s);break;case 2:return""}for(l[3]=c,i=c,v.push(c);;){if(g.index>o)return"";for(s=0,a=Math.pow(2,d),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;switch(c=s){case 0:for(s=0,a=Math.pow(2,8),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;l[h++]=r(s),c=h-1,f--;break;case 1:for(s=0,a=Math.pow(2,16),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;l[h++]=r(s),c=h-1,f--;break;case 2:return v.join("")}if(0==f&&(f=Math.pow(2,d),d++),l[c])m=l[c];else{if(c!==h)return null;m=i+i.charAt(0)}v.push(m),l[h++]=i+m.charAt(0),i=m,0==--f&&(f=Math.pow(2,d),d++)}}};return i}();

// Lossless transport only. Native source-history cells remain ordinary JSON.
function jfTransportHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
function jfPackState(s){if(typeof s!=='string'||s.length<700)return s;const z=LZString.compressToBase64(s);const out='JFZ1:'+s.length+':'+jfTransportHash(s)+':'+z;return out.length<s.length?out:s;}
function jfUnpackState(s){if(typeof s!=='string'||!s.startsWith('JFZ1:'))return s;const m=s.match(/^JFZ1:(\d+):([a-f0-9]+):([A-Za-z0-9+/=]+)$/);if(!m||Number(m[1])>2000000)throw Error('Invalid packed history transport');const raw=LZString.decompressFromBase64(m[3]);if(typeof raw!=='string'||raw.length!==Number(m[1])||jfTransportHash(raw)!==m[2])throw Error('History transport integrity check failed; refusing to continue');return raw;}

const ctx=$('Run Context').first().json,r=$input.first().json,row=r.values?.[0]||[];if(row[0]===ctx.runId){let x;try{x=JSON.parse(jfUnpackState(row[1]));}catch(e){throw Error('Collection completion receipt corrupt: '+e.message);}if(x.context?.runId!==ctx.runId||!Number.isFinite(x.collectionSummary?.collected))throw Error('Collection receipt identity/summary mismatch');if(JSON.stringify(x).length>64000)throw Error('Collection receipt exceeds 64KB');return [{json:{...x,receiptReady:true}}];}if(Date.now()-Date.parse(ctx.startedAt||ctx.now)>30*60000)throw Error('Collection did not publish a completion receipt within 30 minutes; partial updates may exist; notification withheld');return [{json:{receiptReady:false,runId:ctx.runId}}];
}
function step4($input,$){
// Adapted from the live workflow's size check. This demo stops on a pending receipt.
const x = $input.first().json;
if (!x.receiptReady || !x.context?.runId || !Number.isFinite(x.collectionSummary?.collected)) {
  throw Error('Collection not confirmed. Withhold the digest.');
}
const out = { context: x.context, collectionSummary: x.collectionSummary };
if (JSON.stringify(out).length > 64000) throw Error('Summary too large. Withhold the digest.');
return [{ json: out }];
}
function step5($input,$){
// Simplified demonstration of decision precedence. Group by fixture ID.
const { context, collectionSummary } = $input.first().json;
const { rows, collected } = collectionSummary;
if (!Array.isArray(rows) || rows.length !== collected) throw Error('Incomplete sample');
const groups = new Map();
for (const row of rows) {
  if (!row.id) throw Error('Missing identity');
  if (!groups.has(row.id)) groups.set(row.id, []);
  groups.get(row.id).push(row);
}
const ready = [], manualReview = [];
let withheld = 0;
for (const group of groups.values()) {
  if (group.some(row => row.status !== 'open')) {
    withheld++;
    continue;
  }
  const destination = group.every(row => row.location === 'confirmed') ? ready : manualReview;
  destination.push({ company: group[0].company, role: group[0].role });
}
return [{ json: { runId: context.runId, collected, duplicateRows: collected - groups.size,
  withheld, ready, manualReview, mode: 'Preview only' } }];
}

const wrap=json=>({first:()=>({json})});
const begin=()=>step1()[0].json;
const fixture=context=>step2(wrap(context))[0].json;
export function samples(){const c=begin();return JSON.parse(fixture(c).values[0][1]).collectionSummary.rows}
export function digest(rows,mode){
 const ctx=begin(), receipt=JSON.stringify({context:ctx,collectionSummary:{collected:rows.length,rows}});
 let data={values:[[mode==='pending'?'previous':ctx.runId,mode==='damaged'?'{':receipt]]};
 for(const step of [step3,step4,step5]) data=step(wrap(data),()=>wrap(ctx))[0].json;
 return data;
}
