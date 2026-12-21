import { mkdir, writeFile } from 'node:fs/promises';
import { firebaseRequest } from './firebase-auth.mjs';
const base='https://firebaserules.googleapis.com/v1/projects/chica-keicodes-dev';
const release=await firebaseRequest(`${base}/releases/cloud.firestore`);
const ruleset=await firebaseRequest(`https://firebaserules.googleapis.com/v1/${release.rulesetName}`);
const files=ruleset.source.files;
if(files.length!==1 || files[0].name!=='firestore.rules')throw Error('Unexpected rule sources');
const current=files[0].content;
const previous="allow read, write: if collection != '_privateKeepsakes';";
const replacement="allow read, write: if collection != '_privateKeepsakes' && collection != '_privateDoomsdayJourneys';";
if(!current.includes(replacement) && (!current.includes(previous) || (current.match(/^\s*allow\s/gm)||[]).length!==1))throw Error('Rules changed; merge explicitly before applying');
const next=current.includes(replacement)?current:current.replace(previous,replacement);
await mkdir('.local-doomsday-clock/rules-backup',{recursive:true});
await writeFile(`.local-doomsday-clock/rules-backup/${Date.now()}.json`,JSON.stringify({release,files},null,2));
await writeFile('.local-doomsday-clock/firestore.rules',next);
await writeFile('.local-doomsday-clock/emulator.json',JSON.stringify({firestore:{rules:'firestore.rules'},emulators:{firestore:{port:8188},ui:{enabled:false},singleProjectMode:true}},null,2));
const source={files:[{name:'firestore.rules',content:next}]};
const compiled=await firebaseRequest(`${base}:test`,{method:'POST',body:JSON.stringify({source,testSuite:{testCases:[]}})});
if(compiled.issues?.some(i=>i.severity==='ERROR'))throw Error('Rules compilation failed');
if(process.argv.includes('--apply') && next!==current){
  const created=await firebaseRequest(`${base}/rulesets`,{method:'POST',body:JSON.stringify({source})});
  const check=await firebaseRequest(`${base}/releases/cloud.firestore`);
  if(check.rulesetName!==release.rulesetName)throw Error('Active rules changed during preparation');
  await firebaseRequest(`${base}/releases/cloud.firestore`,{method:'PATCH',body:JSON.stringify({release:{name:release.name,rulesetName:created.name}})});
  const after=await firebaseRequest(`${base}/releases/cloud.firestore`);
  if(after.rulesetName!==created.name)throw Error('Rule release verification failed');
}
console.log(process.argv.includes('--apply')?'Private journey namespace denied; other roots preserved; backup saved locally.':'Rules compiled; emulator configuration saved locally.');
