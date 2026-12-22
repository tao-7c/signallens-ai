"use strict";
const Lens = (() => {
  const clean=(s,n=700)=>typeof s==='string'?s.replace(/[\x00-\x1F\x7F]/g,' ').trim().slice(0,n):'';
  const key=s=>clean(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function safeURL(s){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}}
  function canonical(s){const a=safeURL(s);if(!a)return '';const u=new URL(a);u.hash='';for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid$|gclid$)/i.test(k))u.searchParams.delete(k);u.searchParams.sort();return u.href;}
  const asTime=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z$/.test(s)&&Number.isFinite(Date.parse(s))?new Date(s).toISOString():null;
  const kinds=['fact','rumor','inference','countercase'];
  function validate(x){
    if(!x||x.version!==1||!['demo','research'].includes(x.mode)||!clean(x.topic)||!Array.isArray(x.records)||x.records.length<1||x.records.length>100)throw Error('Not a SignalLens v1 case file.');
    const demo=x.mode==='demo';const records=x.records.map(r=>{
      if(!r||!kinds.includes(r.kind)||!key(r.event)||!clean(r.text)||!Array.isArray(r.sources)||r.sources.length>32)throw Error('Malformed evidence record.');
      const sources=[...new Set(r.sources.map(safeURL).filter(Boolean))];
      return {event:clean(r.event,120),at:asTime(r.at),kind:r.kind==='fact'&&!sources.length?'rumor':r.kind,text:clean(r.text),sources};
    });
    return {version:1,mode:demo?'demo':'research',topic:clean(x.topic,180),createdAt:asTime(x.createdAt),records,consulted:[...new Set((Array.isArray(x.consulted)?x.consulted:[]).map(safeURL).filter(Boolean))].slice(0,150),costUSD:typeof x.costUSD==='number'&&Number.isFinite(x.costUSD)&&x.costUSD>=0?x.costUSD:null};
  }
  // A wording match groups duplicate claim records; matching publisher links alone never
  // prove identical claims or independent corroboration. Event labels are model-assisted.
  function clusters(casefile){
    const map=new Map();
    for(const r of casefile.records){
      const id=key(r.event);if(!map.has(id))map.set(id,{id,title:r.event,raw:0,claims:[]});const g=map.get(id);g.raw++;
      const fp=key(r.text);const prior=g.claims.find(c=>c.kind===r.kind&&key(c.text)===fp&&c.at===r.at);
      if(prior){prior.seen++;prior.sources=[...new Set([...prior.sources,...r.sources].map(canonical).filter(Boolean))];}
      else g.claims.push({...r,seen:1,sources:[...new Set(r.sources.map(canonical).filter(Boolean))]});
    }
    return [...map.values()].map(g=>({...g,claims:g.claims.sort((a,b)=>(a.at&&b.at?a.at.localeCompare(b.at):a.at?-1:b.at?1:0))}));
  }
  function reaction(before,after,t0,t1){
    if(!Number.isFinite(before)||!Number.isFinite(after)||before<=0||after<=0||!asTime(t0)||!asTime(t1)||Date.parse(t1)<=Date.parse(t0))throw Error('Use positive prices and a later end time (both UTC).');
    const pct=(after/before-1)*100;if(!Number.isFinite(pct))throw Error('Price range is too large.');return pct;
  }
  const md=s=>String(s).replace(/[\r\n]+/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/([\\\[\]*_`#!|~])/g,'\\$1');
  function markdown(d,group,j={}){
    const out=['# '+md(group.title),'','SignalLens · '+(d.mode==='demo'?'HYPOTHETICAL DEMO — not real market data':'AI-assisted research — check each original source'),'','Topic: '+md(d.topic),'','## Evidence & timeline'];
    for(const r of group.claims){
      out.push('- '+(r.at||'Time unknown')+' · **'+r.kind.toUpperCase()+'** · '+md(r.text)+(r.seen>1?' (×'+r.seen+' repeated records)':''));
      for(const url of r.sources)out.push('  - '+(d.mode==='demo'?'Fixture: '+md(new URL(url).hostname):'Source: <'+url.replace(/[<>]/g,'')+'>'));
    }
    out.push('','## Observed reaction','Observation is not causation.');
    if(j.observation){const p=j.observation;out.push('- '+md(p.symbol)+' · '+md(p.start)+' → '+md(p.end)+' · '+p.before+' → '+p.after+' · '+reaction(p.before,p.after,p.start,p.end).toFixed(2)+'%','- Source / method: '+md(p.source));}else out.push('No prices entered.');
    out.push('','## After-action note',md(j.note||'No review written.'),'');return out.join('\n');
  }
  return {clean,key,safeURL,asTime,kinds,validate,clusters,reaction,markdown};
})();
if(typeof module!=='undefined')module.exports=Lens;