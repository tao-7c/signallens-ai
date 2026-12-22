"use strict";
(()=>{
  const $=s=>document.querySelector(s),ui=(tag,text='',cls='')=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x;};
  let d,gs,current,view='evidence';const notes=new Map();
  const id=()=>JSON.stringify([d.mode,d.topic,d.createdAt,current.id]);
  const stamp=t=>t?t.slice(0,16).replace('T',' ')+' UTC':'Time unreported';
  function journal(){if(notes.has(id()))return notes.get(id());try{return JSON.parse(localStorage.getItem('SignalLens/v1/'+id())||'{}')||{};}catch{return {};}}
  function setCase(input){const v=Lens.validate(input);d=v;gs=Lens.clusters(d);current=gs[0];view='evidence';$('#topic').textContent=d.topic;$('#badge').textContent=d.mode==='demo'?'HYPOTHETICAL DEMO':'AI-GENERATED · CHECK ORIGINALS';
    $('#cost').textContent=d.mode==='demo'?'No live sources or market prices.':('Collected '+stamp(d.createdAt)+' · Reported API cost '+(d.costUSD===null?'unknown':'$'+d.costUSD.toFixed(5)));
    const stats=$('#stats');stats.replaceChildren();for(const [n,t] of [[gs.length,'Event clusters'],[gs.reduce((s,g)=>s+g.claims.length,0),'Distinct claims'],[gs.reduce((s,g)=>s+g.raw-g.claims.length,0),'Duplicate records folded']]){const c=ui('div','','stat');c.append(ui('b',String(n)),ui('span',t));stats.append(c);}
    render();
  }
  function claim(r,mode=d.mode){const x=ui('div','','claim');x.append(ui('div',stamp(r.at)+' · '+r.kind.toUpperCase()+(r.seen>1?' · '+r.seen+' copies':''),'tag'),ui('p',r.text));const l=ui('div','','links');
    for(const url of r.sources){let name=new URL(url).hostname;if(mode==='demo')l.append(ui('span','Fixture: '+name.split('.')[0]));else{const a=ui('a',name);a.href=url;a.rel='noopener noreferrer';a.target='_blank';l.append(a);}}
    if(!r.sources.length)l.append(ui('span','No claim-level citation.'));x.append(l);return x;}
  function review(p){
    p.className='review';const j=journal(),o=j.observation||{};
    p.append(ui('h3','Market observation'),ui('p','Record an observed price window with its unit and source. Leave prices blank for a note-only review. A move is not evidence of causality.','muted'));
    const form=ui('form'),fields=ui('div','','fields'),inputs={};
    function add(n,label,value,placeholder,type='text'){const l=ui('label',label),a=ui(type==='textarea'?'textarea':'input');if(type!=='textarea')a.type=type;a.maxLength=type==='textarea'?2000:200;a.value=value??'';a.placeholder=placeholder;a.id='journal-'+n;l.append(a);(type==='textarea'?form:fields).append(l);inputs[n]=a;return a;}
    add('symbol','Instrument / unit',o.symbol,'e.g. Fictional index / points');add('source','Price source or method',o.source,'venue, dataset or demo assumption');add('start','Start (UTC)',o.start?.slice(0,16),'','datetime-local');add('end','End (UTC)',o.end?.slice(0,16),'','datetime-local');add('before','Opening observation',o.before,'e.g. 100');add('after','Closing observation',o.after,'e.g. 102');
    form.append(fields);add('note','After-action note',j.note,'What changed? Which explanation failed?','textarea');const save=ui('button','Save review','accent');save.type='submit';const msg=ui('p','','hint');msg.setAttribute('role','status');form.append(save,msg);p.append(form);
    if(o.symbol)msg.textContent='Observed move: '+Lens.reaction(o.before,o.after,o.start,o.end).toFixed(2)+'% (manual entry).';
    form.onsubmit=e=>{e.preventDefault();try{let observation=null;const get=n=>inputs[n].value.trim();if(['symbol','source','start','end','before','after'].some(n=>get(n))){if(!['symbol','source','start','end','before','after'].every(n=>get(n)))throw Error('Complete all six observation fields, or clear them for a note-only review.');
      observation={symbol:get('symbol'),source:get('source'),start:get('start')+'Z',end:get('end')+'Z',before:Number(get('before')),after:Number(get('after'))};Lens.reaction(observation.before,observation.after,observation.start,observation.end);}
      const v={note:get('note'),observation};notes.set(id(),v);let persist=true;try{localStorage.setItem('SignalLens/v1/'+id(),JSON.stringify(v));}catch{persist=false;}
      msg.textContent=(persist?'Saved in this browser.':'Saved for this session only; export before closing.')+(observation?' Observed move: '+Lens.reaction(observation.before,observation.after,observation.start,observation.end).toFixed(2)+'%.':'');}
      catch(err){msg.textContent=err.message;}
    };
  }
  function render(){
    const nav=$('#events');nav.replaceChildren();for(const g of gs){const b=ui('button',g.title+' · '+g.claims.length);b.setAttribute('aria-pressed',String(g===current));b.onclick=()=>{current=g;render();};nav.append(b);}
    $('#title').textContent=current.title;for(const t of document.querySelectorAll('[data-view]')){t.setAttribute('aria-pressed',String(t.dataset.view===view));t.onclick=()=>{view=t.dataset.view;render();};}
    const p=$('#panel');p.replaceChildren();p.className='';if(view==='review'){review(p);return;}
    if(view==='timeline'){p.append(ui('p','Source chronology, not proof of causality. Undated items appear last.','hint'));for(const c of current.claims)p.append(claim(c));return;}
    const names={fact:'Sourced reports',rumor:'Unverified / rumor',inference:'Interpretation',countercase:'Countercase · what would weaken the story?'};
    for(const kind of Lens.kinds){const lane=ui('section','','lane '+kind);lane.append(ui('h3',names[kind]));const subset=current.claims.filter(r=>r.kind===kind);if(!subset.length)lane.append(ui('span','None in this case.','muted'));for(const r of subset)lane.append(claim(r));p.append(lane);}
    if(d.consulted.length){const det=ui('details');det.append(ui('summary','All URLs encountered ('+d.consulted.length+')'),ui('p','Case-wide search trail; not all URLs support a specific claim.'));for(const u of d.consulted){const a=ui('a',u);a.href=u;a.target='_blank';a.rel='noopener noreferrer';const row=ui('div','','claim');row.append(a);det.append(row);}p.append(det);}
  }
  $('#load').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>512000)throw Error('Use a case file smaller than 500 KiB.');setCase(JSON.parse(await file.text()));$('#status').textContent='Case imported.';}catch(err){$('#status').textContent='Import failed. '+err.message;}e.target.value='';};
  $('#demo').onclick=()=>{setCase(DemoCase);$('#status').textContent='Hypothetical practice case loaded.';};
  $('#export').onclick=()=>{try{const blob=new Blob([Lens.markdown(d,current,journal())],{type:'text/markdown;charset=utf-8'});const a=ui('a');a.href=URL.createObjectURL(blob);a.download=(current.id.replace(/\s/g,'-').slice(0,70)||'case')+'.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('#status').textContent='Markdown export prepared.';}catch(err){$('#status').textContent='Export failed. '+err.message;}};
  setCase(DemoCase);
})();