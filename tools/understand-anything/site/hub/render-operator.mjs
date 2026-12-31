// Operator block of the hub start page (ORISO-Docs#91): who runs this platform, plus dated key figures.
// Input is the snapshot already validated by tools/public_operator_snapshot.py; nothing is fetched here.
// Values appear only for a snapshot a human confirmed. Everything else says "missing" or "unconfirmed".
const escape=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const text=(de,en)=>`<span lang="de">${escape(de)}</span><span lang="en">${escape(en)}</span>`;
const lookup=(payload,key)=>key.split('.').reduce((value,part)=>value?.[part],payload);
const FACTS=[
 ['operator.legalName','Rechtlicher Name','Legal name'],
 ['operator.address','Adresse','Address'],
 ['operator.contactEmail','Kontakt-E-Mail','Contact email'],
 ['operator.contactPhone','Kontakt-Telefon','Contact phone'],
 ['operator.dpoName','Datenschutzbeauftragte','Data protection officer'],
 ['supervisoryAuthority.name','Aufsichtsbehörde','Supervisory authority'],
 ['supervisoryAuthority.address','Adresse der Aufsichtsbehörde','Supervisory authority address'],
 ['supervisoryAuthority.legalFramework','Rechtsrahmen','Legal framework']
];
const FRAMEWORKS={KDG:['Kirchliches Datenschutzgesetz (KDG)','Church data protection act (KDG)'],GDPR:['Datenschutz-Grundverordnung (DSGVO)','General Data Protection Regulation (GDPR)']};
const FIGURES=[
 ['tenants','Träger','Tenants'],
 ['counsellingCentres','Beratungsstellen','Counselling centres'],
 ['activeCounsellors','Aktive Beratende','Active counsellors'],
 ['registeredClients','Registrierte Ratsuchende','Registered clients']
];
export const operatorMarker='<!-- operator-block -->';
// sourceDate may have any ISO form Python reads, such as 20261002T100000Z or 2026-W40-5T10:00:00Z. A calendar date
// is shortened to its day; any other form is shown as written, because cutting it would publish a wrong date.
const isoDay=iso=>/^(\d{4})-(\d{2})-(\d{2})(?!\d)/.exec(iso)||/^(\d{4})(\d{2})(\d{2})(?!\d)/.exec(iso);
const dateDe=iso=>isoDay(iso)?.slice(1).reverse().join('.')??iso;
const dateEn=iso=>isoDay(iso)?.slice(1).join('-')??iso;
function logo(theming){
 const source=theming?.logo||theming?.associationLogo;
 if(!source)return '';
 const encoded=source.split(',').pop(),bytes=Buffer.from(encoded,'base64');
 const mime=bytes[0]===0x89?'image/png':bytes[0]===0xff?'image/jpeg':bytes[0]===0x47?'image/gif':'image/x-icon';
 // Same warning as in public_operator_snapshot.py: the logo is the tenant's appearance and may belong to someone else.
 return `<figure class="oplogo"><img src="data:${mime};base64,${escape(encoded)}" alt=""><figcaption>${text('Erscheinungsbild des aufgelösten Mandanten; keine Betreiberidentität','Appearance of the resolved tenant; not operator identity')}</figcaption></figure>`;
}
export function renderOperator(snapshot,confirmed){
 const {payload}=snapshot;
 const open=value=>`<span class="status ${value===undefined?'plan':'warn'}">${value===undefined?text('Fehlt','Missing'):text('Unbestätigt','Unconfirmed')}</span>`;
 const state=confirmed?['ok','Bestätigt','Confirmed']:snapshot.status==='unavailable'?['plan','Noch keine Daten','No data yet']:['warn','Unbestätigt','Unconfirmed'];
 const note=confirmed?'':`<p class="d">${snapshot.status==='unavailable'
  ?text('Für diese Ausgabe liegen noch keine Betreiberdaten vor.','No operator data has been provided for this edition yet.')
  :text('Die Angaben liegen vor, sind aber noch nicht vom Betreiber bestätigt. Deshalb werden sie hier nicht gezeigt.','The facts are on file but the operator has not confirmed them yet, so they are not shown here.')}</p>`;
 const facts=FACTS.map(([key,de,en])=>{
  const value=lookup(payload,key),framework=key==='supervisoryAuthority.legalFramework'?FRAMEWORKS[value]:undefined;
  const shown=confirmed&&value!==undefined?(framework?text(...framework):escape(value)):open(value);
  return `<div><dt class="vlabel">${text(de,en)}</dt><dd class="vvalue" data-operator-fact="${key}">${shown}</dd></div>`;
 }).join('\n      ');
 const figures=FIGURES.map(([key,de,en])=>{
  const {count,asOfDate}=lookup(payload,'keyFigures.'+key)||{};
  // JSON.parse rounds larger integers, so the page would publish a wrong number without this stop.
  if(count!==undefined&&!Number.isSafeInteger(count))throw Error('Key figure is too large to publish exactly: '+key);
  const value=confirmed&&count!==undefined?text(count.toLocaleString('de-DE'),count.toLocaleString('en-GB')):open(count);
  const date=confirmed&&asOfDate?text('Stand '+dateDe(asOfDate),'As of '+asOfDate):text('Stand unbekannt','Date unknown');
  return `<div class="card opfigure" data-key-figure="${key}"><dt class="d">${text(de,en)}</dt><dd class="opcount">${value}</dd><dd class="n">${date}</dd></div>`;
 }).join('\n      ');
 const asOf=snapshot.sourceDate?text('Stand der Betreiberdaten: '+dateDe(snapshot.sourceDate),'Operator data as of '+dateEn(snapshot.sourceDate)):text('Stand der Betreiberdaten: unbekannt','Operator data date: unknown');
 const proof=[['Snapshot SHA-256',snapshot.snapshotHash],['Source SHA-256',snapshot.sourceHash],['Schema SHA-256',snapshot.schemaHash],['Origin',snapshot.origin]].filter(([,value])=>value);
 // Without any data one sentence says so; a wall of empty fields would only hide the features below.
 const body=snapshot.status==='unavailable'?'':`<div class="opcard">${confirmed?logo(payload.branding?.theming):''}<dl class="opfacts">
      ${facts}
    </dl></div>
    <h3>${text('Kennzahlen','Key figures')}</h3>
    <dl class="opfigures">
      ${figures}
    </dl>`;
 return `<section id="betreiber" data-operator-snapshot="${escape(snapshot.snapshotHash)}">
    <div class="ch"><h2>${text('Betreiber','Operator')}</h2><span class="status ${state[0]}">${text(state[1],state[2])}</span>
      <span class="sub2">${asOf}</span></div>
    ${note}
    ${body}
    <details class="opproof"><summary>${text('Technischer Nachweis','Technical evidence')}</summary><dl>${proof.map(([key,value])=>`<dt>${key}</dt><dd class="mono">${escape(value)}</dd>`).join('')}</dl></details>
  </section>`;
}
