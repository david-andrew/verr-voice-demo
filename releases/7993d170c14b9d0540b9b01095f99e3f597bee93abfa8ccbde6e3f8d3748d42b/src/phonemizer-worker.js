// GPL-3.0-or-later: standalone eSpeak NG pronunciation worker.
// License and corresponding sources: ../public/espeak/NOTICE.html.
import { createEspeak } from '../public/espeak/dist/browser.js';
import { britishIpa } from './pronunciation.js';
let engine, queue=Promise.resolve();
onmessage=({data})=>{
 queue=queue.catch(()=>{}).then(async()=>{
  try {
   engine ||= await createEspeak({dataUrl:new URL('../public/espeak/espeak-ng-data/',import.meta.url).href});
   const results=[];
   for(const request of data.requests){
    await engine.loadVoice(request.voice);
    let ipa=engine.phonemes(request.word,{separator:'\u200d',tie:true}).trim();
    // en-gb writes "cat" and "bath" alike; its RP voice tells them apart (lyrics.py dictionary_phones).
    if(request.voice==='en-gb'&&ipa){await engine.loadVoice('en-gb-x-rp');ipa=britishIpa(ipa,engine.phonemes(request.word,{separator:'\u200d',tie:true}).trim());}
    results.push({...request,ipa});
   }
   postMessage({id:data.id,results,version:engine.version});
  } catch(error){postMessage({id:data.id,error:error.message || String(error)});}
 });
};
