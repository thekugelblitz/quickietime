import type { Utility } from './utilities';

export type UtilitySettings = { mode?: string; number?: number; extra?: number; secondary?: string; flag?: boolean };
export type UtilityResult = { text: string; stats?: { label: string; value: string | number }[] };
export const LOCAL_INPUT_LIMIT = 20000;
const MAX_OUTPUT = 100000;
const segmenter = new Intl.Segmenter(undefined,{granularity:'word'});
const sentenceSegmenter = new Intl.Segmenter(undefined,{granularity:'sentence'});
export const words = (text:string):string[] => [...segmenter.segment(text)].filter(p=>p.isWordLike).map(p=>p.segment);
const lines = (text:string) => text.replace(/\r\n?/g,'\n').split('\n');
const integer = (value:number|undefined,fallback:number,min:number,max:number) => {
  const n=value ?? fallback;
  if(!Number.isInteger(n)||n<min||n>max) throw new Error(`Choose a whole number from ${min} to ${max}.`);
  return n;
};
const duration = (seconds:number) => {
  const rounded=Math.ceil(seconds);
  return `${Math.floor(rounded/60)}m ${String(rounded%60).padStart(2,'0')}s`;
};
const stats = (pairs:[string,string|number][]) => pairs.map(([label,value])=>({label,value}));
const result = (text:string, pairs:[string,string|number][]=[]):UtilityResult => {
  if(text.length>MAX_OUTPUT) throw new Error('The result would be too large. Use a smaller input or repetition count.');
  return {text,stats:stats(pairs)};
};

const GSM_BASIC = new Set(Array.from("@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà"));
const GSM_EXTENDED = new Set(Array.from("\f^{}\\[~]|€"));
export function smsEstimate(text:string) {
  const chars=Array.from(text);
  const gsm=chars.every(c=>GSM_BASIC.has(c)||GSM_EXTENDED.has(c));
  const weights=chars.map(c=>gsm?(GSM_EXTENDED.has(c)?2:1):c.length);
  const units=weights.reduce((n,w)=>n+w,0);
  const single=gsm?160:70, multi=gsm?153:67;
  if(!units) return {encoding:gsm?'GSM-7':'Unicode (UTF-16)',units,segments:0,remaining:single};
  if(units<=single) return {encoding:gsm?'GSM-7':'Unicode (UTF-16)',units,segments:1,remaining:single-units};
  let segments=1,used=0;
  for(const weight of weights){if(used+weight>multi){segments++;used=0;}used+=weight;}
  return {encoding:gsm?'GSM-7':'Unicode (UTF-16)',units,segments,remaining:multi-used};
}

const nato = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const digits = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
export function convertTime(input:string,mode:string) {
  const raw=input.trim();
  if(mode==='To 24-hour'){
    const m=raw.match(/^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)$/i);
    if(!m||Number(m[1])<1||Number(m[1])>12) throw new Error('Enter a valid time such as 3:30 PM or 12 AM.');
    const h=Number(m[1])%12+(m[3].toLowerCase()==='pm'?12:0), min=m[2]??'00';
    const hour=String(h).padStart(2,'0');
    return `${hour}${min} · ${hour}:${min}`;
  }
  const m=raw.match(/^(\d{2}):?([0-5]\d)$/);
  if(!m||Number(m[1])>23)throw new Error('Enter a valid 24-hour time, e.g. 1530 or 15:30.');
  const h=Number(m[1]);
  return `${h%12||12}:${m[2]} ${h<12?'AM':'PM'}`;
}

export function lineDiff(a:string,b:string) {
  const x=a === '' ? [] : lines(a),y=b === '' ? [] : lines(b);
  if(x.length>300||y.length>300)throw new Error('Compare up to 300 lines in each field.');
  const dp=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1));
  for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)dp[i][j]=x[i]===y[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const out:string[]=[];let i=0,j=0,added=0,removed=0;
  while(i<x.length||j<y.length){
    if(i<x.length&&j<y.length&&x[i]===y[j]){out.push('  '+x[i]);i++;j++;}
    else if(i<x.length&&(j===y.length||dp[i+1][j]>=dp[i][j+1])){out.push('- '+x[i++]);removed++;}
    else {out.push('+ '+y[j++]);added++;}
  }
  return result(out.join('\n'),[['Added lines',added],['Removed lines',removed]]);
}

function randomIndex(max:number) {
  // Rejection sampling avoids modulo bias.
  const cap = Math.floor(0x100000000/max)*max; const data=new Uint32Array(1);
  do {crypto.getRandomValues(data);} while(data[0]>=cap);
  return data[0]%max;
}
function shuffle<T>(items:T[]):T[] {
  const out=[...items]; for(let i=out.length-1;i>0;i--){const j=randomIndex(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;
}

export function whatsappFormat(text:string,mode:string):string {
  if(!text || mode==='As written')return text;
  if(['Bold','Italic','Strikethrough','Monospace'].includes(mode)){
    const marker=mode==='Bold'?'*':mode==='Italic'?'_':mode==='Strikethrough'?'~':'```';
    return lines(text).map(line=>line.trim()?line.replace(/^(\s*)(.*?)(\s*)$/u,(_,before,core,after)=>before+marker+core+marker+after):line).join('\n');
  }
  let number=0;return lines(text).map(line=>line.trim()?(mode==='Quote'?'> ':mode==='Numbered list'?(++number)+'. ':'- ')+line.trim():'').join('\n');
}
function changeCase(text:string,mode:string):string {
  if(mode==='Uppercase')return text.toLocaleUpperCase();
  if(mode==='Lowercase')return text.toLocaleLowerCase();
  if(mode==='Title case')return text.trim().toLocaleLowerCase().replace(/(^|[^\p{L}\p{N}])(\p{L})/gu,(_,a,b)=>a+b.toLocaleUpperCase());
  if(mode==='Sentence case')return text.toLocaleLowerCase().replace(/(^\s*|[.!?]\s+|\n+)(\p{L})/gu,(_,a,b)=>a+b.toLocaleUpperCase());
  const tokens=text.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu,'$1 $2').replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu,'$1 $2').match(/[\p{L}\p{N}]+/gu)?.map(s=>s.toLocaleLowerCase())??[];
  const upper=(s:string)=>s.charAt(0).toLocaleUpperCase()+s.slice(1);
  if(mode==='camelCase')return tokens.map((t,i)=>i===0?t:upper(t)).join('');
  if(mode==='PascalCase')return tokens.map(upper).join('');
  return tokens.join(mode==='snake_case'?'_':'-');
}
const fontMap:Record<string,[number,number,number]>={'Bold':[0x1d400,0x1d41a,0x1d7ce],'Sans bold':[0x1d5d4,0x1d5ee,0x1d7ec],'Monospace':[0x1d670,0x1d68a,0x1d7f6]};
function styleUnicode(text:string,mode:string) {
  return Array.from(text,c=>{
    const n=c.codePointAt(0)!;
    if(mode==='Fullwidth')return n===32?'　':n>=33&&n<=126?String.fromCodePoint(n+0xfee0):c;
    const set=fontMap[mode]??fontMap.Bold;
    return n>=65&&n<=90?String.fromCodePoint(set[0]+n-65):n>=97&&n<=122?String.fromCodePoint(set[1]+n-97):n>=48&&n<=57?String.fromCodePoint(set[2]+n-48):c;
  }).join('');
}
function normalizedWords(text:string){return words(text).map(w=>w.normalize('NFC').toLocaleLowerCase());}

export function runUtility(id:Utility,input:string,settings:UtilitySettings={}):UtilityResult {
  if(input.length>LOCAL_INPUT_LIMIT||(settings.secondary?.length??0)>LOCAL_INPUT_LIMIT)throw new Error('Input is limited to 20,000 characters per box.');
  const mode=settings.mode??'', text=input.replace(/\r\n?/g,'\n'), count=words(text).length;
  if(!input.trim()&&id!=='text-compare')return result('');
  switch(id){
    case 'word-counter':{
      const chars=Array.from(text).length, nonSpace=Array.from(text.replace(/\s/gu,'')).length;
      const sentences=[...sentenceSegmenter.segment(text)].filter(s=>words(s.segment).length>0).length;
      const paragraphs=text.trim().split(/\n\s*\n/).filter(s=>s.trim()).length;
      const wpm=integer(settings.number,200,50,1000);
      return result(`${count} words\n${chars} characters\n${sentences} sentences\n${paragraphs} paragraphs`,[['Words',count],['Characters',chars],['Without whitespace',nonSpace],['Sentences',sentences],['Paragraphs',paragraphs],['Reading time',duration(count/wpm*60)]]);
    }
    case 'case-converter':return result(changeCase(text,mode||'Title case'));
    case 'whatsapp-formatter':return result(whatsappFormat(text,mode||'Bold'));
    case 'remove-duplicates':{
      const seen=new Set<string>();const unique=lines(text).filter(line=>{const key=settings.flag?line.trim().toLocaleLowerCase():line.trim();if(seen.has(key)||!key)return false;seen.add(key);return true;});
      return result(unique.join('\n'),[['Unique entries',unique.length],['Removed lines',lines(text).length-unique.length]]);
    }
    case 'remove-line-breaks':return result(mode==='Join all'?text.replace(/\n+/g,' ').replace(/[ \t]+/g,' ').trim():text.split(/\n\s*\n/).map(p=>p.replace(/\n/g,' ').replace(/[ \t]+/g,' ').trim()).filter(Boolean).join('\n\n'));
    case 'text-compare':return lineDiff(text,settings.secondary??'');
    case 'text-cleaner':{
      let cleaned=text.split('\n').map(l=>l.replace(/[ \t\u00a0]+/g,' ').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
      if(settings.flag)cleaned=cleaned.replace(/[\u200b\ufeff]/gu,'');
      return result(cleaned,[['Characters removed',Array.from(text).length-Array.from(cleaned).length]]);
    }
    case 'word-frequency':{
      const map=new Map<string,number>();for(const w of normalizedWords(text))map.set(w,(map.get(w)??0)+1);
      const rows=[...map].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,100);
      return result(rows.map(([w,n])=>`${w}: ${n} (${(100*n/count).toFixed(1)}%)`).join('\n'),[['Words',count],['Unique words',map.size],['Showing',rows.length]]);
    }
    case 'speech-duration':case 'reading-time':{
      const wordTotal=id==='reading-time'&&mode==='Word count'?integer(Number(text),0,0,1000000):count;
      const wpm=integer(settings.number,id==='speech-duration'?120:200,50,1000);
      const pauses=id==='speech-duration'?integer(settings.extra,0,0,3600):0;
      return result(`${wordTotal} words at ${wpm} words/minute: ${duration(wordTotal/wpm*60+pauses)}`,[['Words',wordTotal],['Words/minute',wpm],['Estimated time',duration(wordTotal/wpm*60+pauses)]]);
    }
    case 'sms-calculator':{
      const s=smsEstimate(input);return result(`${s.encoding} · ${s.units} units · ${s.segments} segment(s)\n${s.remaining} units remaining in last segment`,[['Encoding',s.encoding],['Units',s.units],['Segments',s.segments],['Remaining',s.remaining]]);
    }
    case 'unicode-fonts':return result(styleUnicode(input,mode||'Bold'));
    case 'text-repeater':{
      const n=integer(settings.number,3,1,100);
      const sep=mode==='New line'?'\n':mode==='No separator'?'':mode==='Comma'?', ':' ';
      if(input.length*n+sep.length*(n-1)>MAX_OUTPUT)throw new Error('The repeated text would exceed 100,000 characters.');
      return result(Array(n).fill(input).join(sep),[['Repetitions',n]]);
    }
    case 'sort-lines':{
      let list=lines(text).map(l=>l.trim()).filter(Boolean);
      if(mode==='Reverse')list.reverse();
      else if(mode==='Shuffle')list=shuffle(list);
      else list.sort((a,b)=>(mode==='Z–A'?-1:1)*a.localeCompare(b,undefined,{numeric:mode==='Natural',sensitivity:'base'}));
      return result(list.map((l,i)=>settings.flag?`${i+1}. ${l}`:l).join('\n'),[['Entries',list.length]]);
    }
    case 'keyword-density':{
      const haystack=normalizedWords(text), needle=normalizedWords(settings.secondary??'');
      if(!needle.length)throw new Error('Enter a word or phrase to check.');
      let matches=0;for(let i=0;i<=haystack.length-needle.length;){if(needle.every((w,j)=>w===haystack[i+j])){matches++;i+=needle.length;}else i++;}
      const share=haystack.length?(matches*needle.length/haystack.length*100).toFixed(2)+'%':'0%';
      return result(`${needle.join(' ')}: ${matches} occurrence(s) / ${haystack.length} words\nMatched-word share: ${share}`,[['Occurrences',matches],['Total words',haystack.length],['Matched-word share',share]]);
    }
    case 'random-picker':{
      let entries=lines(text).map(s=>s.trim()).filter(Boolean);
      if(settings.flag)entries=[...new Set(entries)];
      const n=integer(settings.number,1,1,100);
      if(n>entries.length)throw new Error('There are fewer entries than the requested selections.');
      return result(shuffle(entries).slice(0,n).join('\n'),[['Picked',n],['Entries',entries.length]]);
    }
    case 'nato-phonetic':return result(Array.from(input,c=>{const n=c.codePointAt(0)!;return n>=97&&n<=122?nato[n-97]:n>=65&&n<=90?nato[n-65]:n>=48&&n<=57?digits[n-48]:/\s/u.test(c)?'/':c;}).join(' '));
    case 'military-time':return result(convertTime(input,mode||'To 24-hour'));
  }
}
