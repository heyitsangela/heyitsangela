import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';

const workflow = JSON.parse(readFileSync(new URL('./job-finder-demo.json', import.meta.url)));
const nodes = workflow.nodes;
const context = {runId:'demo-1', startedAt:new Date().toISOString()};
function run(i, input, ctx=context) {
  const $input = {first:()=>({json:input})};
  const $ = name => {
    assert.equal(name,'Run Context');
    return {first:()=>({json:ctx})};
  };
  const source = nodes[i].parameters.jsCode;
  const result = runInNewContext('(function(){'+source+'\n})()', {$input,$}, {timeout:1000});
  return JSON.parse(JSON.stringify(result[0].json));
}
function receipt(data) { return {values:[[context.runId,JSON.stringify(data)]]}; }

test('manual chain contains only a trigger and local code', () => {
  assert.equal(workflow.active,false);
  assert.equal(nodes[0].type,'n8n-nodes-base.manualTrigger');
  for(let i=1;i<nodes.length;i++) {
    assert.equal(nodes[i].type,'n8n-nodes-base.code');
    assert.equal(workflow.connections[nodes[i-1].name].main[0][0].node,nodes[i].name);
    assert.ok(!nodes[i].credentials);
  }
});
test('six source rows become two separate review items', () => {
  const ctx=run(1,{});
  const result=nodes.slice(2).reduce((value,_,i)=>run(i+2,value,ctx),ctx);
  assert.deepEqual(result, {runId:ctx.runId,collected:6,duplicateRows:1,withheld:3,
    ready:[{company:'Kite & Quill',role:'Content Lead'}],
    manualReview:[{company:'Tea Tin Systems',role:'Campaign Lead'}],mode:'Preview only'});
});
test('a stale receipt delays the digest', () => {
  const pending=run(3,{values:[['other-run','{}']]});
  assert.equal(pending.receiptReady,false);
  assert.throws(()=>run(4,pending),/Withhold/);
});
test('timeout stops processing', () => {
  assert.throws(()=>run(3,{values:[]},{...context,startedAt:'2020-01-01T00:00:00Z'}),/30 minutes/);
});
test('corrupt or mismatched receipts stop processing', () => {
  assert.throws(()=>run(3,{values:[[context.runId,'{']] }),/corrupt/);
  assert.throws(()=>run(3,receipt({context:{runId:'wrong'},collectionSummary:{collected:1}})),/mismatch/);
  assert.throws(()=>run(3,receipt({context,collectionSummary:{collected:'6'}})),/mismatch/);
});
test('the size check rejects oversized handoffs', () => {
  assert.throws(()=>run(3,receipt({context,collectionSummary:{collected:0,data:'a'.repeat(64001)}})),/exceeds/);
});
test('one decline suppresses the whole group even if another record is open', () => {
  const rows=[{id:'X',status:'open',location:'confirmed'},{id:'X',status:'declined'}];
  const result=run(5,{context,collectionSummary:{collected:2,rows}});
  assert.equal(result.withheld,1);
  assert.equal(result.ready.length + result.manualReview.length,0);
});
