import {mkdir,open,readFile,rename,unlink,writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';import {join,resolve} from 'node:path';import {pathToFileURL} from 'node:url';
import {obtain,reportedCost,unpack} from './grok.mjs';import demo from './demo.js';
export async function metered(dir,fn,{day=new Date().toISOString().slice(0,10),maxCalls=2,maxUSD=.25}={}){
  if(!Number.isInteger(maxCalls)||maxCalls<1||maxCalls>20||!Number.isFinite(maxUSD)||maxUSD<=0)throw Error('Invalid budget or request limit.');
  await mkdir(dir,{recursive:true,mode:0o700});const prefix=join(dir,day),lock=prefix+'.lock',ledger=prefix+'.json';
  let fh;try{fh=await open(lock,'wx',0o600);}catch(e){if(e.code==='EEXIST')throw Error('Another request or an interrupted run holds today’s lock. Check billing before removing it.');throw e;}
  try {
    const save=async s=>{await writeFile(ledger+'.tmp',JSON.stringify(s),{mode:0o600});await rename(ledger+'.tmp',ledger);};
    let state;try{state=JSON.parse(await readFile(ledger,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;state={attempts:0,usd:0,unknown:false};}
    if(!Number.isInteger(state.attempts)||state.attempts<0||typeof state.unknown!=='boolean'||!Number.isFinite(state.usd)||state.usd<0)throw Error('Invalid local usage ledger.');
    if(state.unknown)throw Error('An earlier request has unknown cost. Check the provider dashboard; automatic calls are paused for this UTC day.');
    if(state.attempts>=maxCalls||state.usd>=maxUSD)throw Error('Daily request or spending threshold reached.');
    state.attempts++;state.unknown=true;await save(state);
    const response=await fn();const cost=reportedCost(response);
    if(cost!==null){state.usd+=cost;state.unknown=false;await save(state);}return response;
  }finally{await fh.close();await unlink(lock);}
}
export async function run(args,env=process.env){
  if(args.length===0||args[0]==='--help'){console.log('node research.mjs --demo case.json\nnode research.mjs --live "public news topic" fresh-case.json');return;}
  const live=args[0]==='--live'&&args.length===3,offline=args[0]==='--demo'&&args.length===2;
  if(!live&&!offline)throw Error('Invalid arguments; see --help.');
  if(live&&(!env.XAI_API_KEY||!env.XAI_MODEL))throw Error('Set XAI_API_KEY and XAI_MODEL first.');
  if(live&&(args[1].trim().length<2||args[1].length>180))throw Error('Topic must be 2–180 characters.');
  // Reserve the new file before incurring any costs. Never overwrite an existing case.
  const out=resolve(args.at(-1));const handle=await open(out,'wx',0o600);let ok=false;
  try{const data=offline?demo:unpack(await metered(join(homedir(),'.signallens','usage'),()=>obtain(args[1],{key:env.XAI_API_KEY,model:env.XAI_MODEL}),{maxCalls:Number(env.SIGNALLENS_DAILY_CALLS??2),maxUSD:Number(env.SIGNALLENS_DAILY_USD??.25)}),args[1]);await handle.writeFile(JSON.stringify(data,null,2)+'\n');ok=true;console.log('Saved '+data.records.length+' records. '+(offline?'Hypothetical demo; no API request.':'Reported cost (USD): '+(data.costUSD??'unknown')));}
  finally{await handle.close();if(!ok)await unlink(out);}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run(process.argv.slice(2)).catch(e=>{console.error('SignalLens: '+e.message);process.exitCode=1;});