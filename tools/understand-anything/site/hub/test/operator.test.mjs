import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {renderOperator} from '../render-operator.mjs';
import {operatorInputs} from '../publication.mjs';
const payload={operator:{legalName:'Synthetic <b>Operator</b>',address:'Example Street 1\n12345 Example',dpoName:'Synthetic Officer'},supervisoryAuthority:{name:'Synthetic Authority',legalFramework:'KDG'},keyFigures:{tenants:{count:0,asOfDate:'2026-10-01'},registeredClients:{count:12345}},branding:{theming:{logo:'iVBORw0KGgo='}}};
const snapshot={status:'partial',payload,sourceDate:'2026-10-02T10:00:00Z',snapshotHash:'a'.repeat(64),sourceHash:'b'.repeat(64),schemaHash:'c'.repeat(64),origin:'https://operator.example.invalid'};
const unavailable={...snapshot,status:'unavailable',payload:{},sourceDate:null,sourceHash:null,origin:null};

test('a confirmed snapshot shows identity, preset, dated figures and the logo, escaped',()=>{
 const html=renderOperator(snapshot,true);
 assert.ok(html.includes('Synthetic &lt;b&gt;Operator&lt;/b&gt;')&&!html.includes('<b>'));
 for(const value of ['Example Street 1','Synthetic Officer','Synthetic Authority','Kirchliches Datenschutzgesetz (KDG)','Stand 01.10.2026','As of 2026-10-01','Operator data as of 2026-10-02','12.345','12,345','data:image/png;base64,iVBORw0KGgo='])assert.ok(html.includes(value),value);
 assert.match(html,/data-key-figure="tenants">.*?<span lang="de">0<\/span>/);
 assert.match(html,/data-key-figure="registeredClients">.*?Date unknown/);
 assert.match(html,/data-operator-fact="operator.contactEmail">.*?Missing/);
});
test('a compact source date is shown as a day; other accepted forms stay whole',()=>{
 for(const sourceDate of ['20261002T100000Z','2026-10-02T10:00:00+02:00']){
  const html=renderOperator({...snapshot,sourceDate},true);
  assert.ok(html.includes('Stand der Betreiberdaten: 02.10.2026<')&&html.includes('Operator data as of 2026-10-02<'),sourceDate);
 }
 for(const sourceDate of ['2026-W40-5T10:00:00Z','2026W405T100000Z']){
  const html=renderOperator({...snapshot,sourceDate},true);
  assert.ok(html.includes('Stand der Betreiberdaten: '+sourceDate+'<')&&html.includes('Operator data as of '+sourceDate+'<'),sourceDate);
 }
});
test('only the framework field is translated; a name such as KDG or constructor stays as written',()=>{
 for(const name of ['KDG','constructor'])assert.ok(renderOperator({...snapshot,payload:{operator:{legalName:name}}},true).includes(`data-operator-fact="operator.legalName">${name}</dd>`));
});
test('a count beyond exact integers stops the build, confirmed or not',()=>{
 const large={...snapshot,payload:JSON.parse('{"keyFigures":{"tenants":{"count":9007199254740993}}}')};
 for(const confirmed of [true,false])assert.throws(()=>renderOperator(large,confirmed),/too large to publish exactly: tenants/);
});
test('the logo is labelled as tenant appearance in both languages',()=>{
 const html=renderOperator(snapshot,true);assert.ok(html.includes('not operator identity')&&html.includes('keine Betreiberidentität'));
});
test('unconfirmed facts are named as unconfirmed and never shown',()=>{
 const html=renderOperator(snapshot,false);
 for(const secret of ['Synthetic Officer','Example Street','Synthetic Authority','12345','01.10.2026','data:image'])assert.ok(!html.includes(secret),secret);
 assert.match(html,/data-operator-fact="operator.legalName">.*?Unconfirmed/);
 assert.ok(html.includes('has not confirmed them yet'));
});
test('without a snapshot the block says so and invents nothing',()=>{
 const html=renderOperator(unavailable,false);
 assert.ok(html.includes('No data yet')&&html.includes('Noch keine Daten'));
 assert.ok(!html.includes('data-operator-fact')&&!html.includes('data-key-figure'),'one sentence instead of twelve empty fields');
 assert.ok(!/lang="de">0</.test(html));assert.ok(!html.includes('null')&&!html.includes('undefined'));
});
test('every visible text exists in German and English',()=>{
 for(const html of [renderOperator(snapshot,true),renderOperator(unavailable,false)])assert.equal(html.split('lang="de"').length,html.split('lang="en"').length);
});
test('a release build uses the committed operator files; explicit inputs win; a lone confirmation or an uncommitted edit fails',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'hub-operator-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const git=(...args)=>execFileSync('git',['-c','user.name=t','-c','user.email=t@example.invalid',...args],{cwd:root,stdio:'pipe'});
 const dir=path.join(root,'tools/understand-anything/site/hub/operator');fs.mkdirSync(dir,{recursive:true});git('init','-q');git('commit','-q','--allow-empty','-m','init');
 assert.deepEqual(operatorInputs(root),{operatorSnapshot:undefined,operatorConfirmation:undefined});
 fs.writeFileSync(path.join(dir,'confirmation.json'),'{}');git('add','.');git('commit','-qm','confirmation');
 assert.throws(()=>operatorInputs(root),/without operator snapshot/);
 fs.writeFileSync(path.join(dir,'snapshot.json'),'{}');git('add','.');git('commit','-qm','snapshot');
 assert.deepEqual(operatorInputs(root),{operatorSnapshot:path.join(dir,'snapshot.json'),operatorConfirmation:path.join(dir,'confirmation.json')});
 assert.deepEqual(operatorInputs(root,{operatorSnapshot:'/x.json'}),{operatorSnapshot:'/x.json',operatorConfirmation:undefined});
 fs.appendFileSync(path.join(dir,'snapshot.json'),'\n');assert.throws(()=>operatorInputs(root));
 git('checkout','-q','--','.');fs.rmSync(path.join(dir,'confirmation.json'));assert.throws(()=>operatorInputs(root),/missing from the checkout.*confirmation/);
 fs.rmSync(path.join(dir,'snapshot.json'));assert.throws(()=>operatorInputs(root),/missing from the checkout/);
});
