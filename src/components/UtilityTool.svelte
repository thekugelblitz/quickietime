<script lang="ts">
  import type { UtilityDefinition } from '@/lib/utilities';
  import { runUtility, whatsappFormat, LOCAL_INPUT_LIMIT, type UtilityResult } from '@/lib/utility-engine';
  import { copyText } from '@/lib/clipboard';
  import WhatsAppPreview from './WhatsAppPreview.svelte';

  let { utility }: { utility: UtilityDefinition } = $props();
  const id = $derived(utility.id);
  const options: Partial<Record<UtilityDefinition['id'], string[]>> = {
    'case-converter':['Title case','Uppercase','Lowercase','Sentence case','camelCase','PascalCase','snake_case','kebab-case'],
    'whatsapp-formatter':['As written','Bold','Italic','Strikethrough','Monospace','Quote','Bullets','Numbered list'],
    'remove-line-breaks':['Keep paragraphs','Join all'],
    'reading-time':['Word count','Passage'],
    'unicode-fonts':['Bold','Sans bold','Monospace','Fullwidth'],
    'text-repeater':['Space','New line','Comma','No separator'],
    'sort-lines':['A–Z','Z–A','Natural','Reverse','Shuffle'],
    'military-time':['To 24-hour','To 12-hour'],
  };
  const choices = $derived(options[id]??[]);
  const num = $derived(['word-counter','speech-duration','reading-time','text-repeater','random-picker'].includes(id));
  const speed = $derived(['word-counter','speech-duration','reading-time'].includes(id));
  const flags: Partial<Record<UtilityDefinition['id'],string>> = {
    'remove-duplicates':'Ignore upper/lowercase when comparing',
    'text-cleaner':'Also remove zero-width spaces and byte-order marks',
    'sort-lines':'Add sequential line numbers',
    'random-picker':'Remove duplicate entries before drawing',
  };
  const secondaryLabel = $derived(id==='text-compare'?'Revised text':id==='keyword-density'?'Word or phrase':'');
  const defaultNumber = (key:string) => key==='speech-duration'?120:key==='text-repeater'?3:key==='random-picker'?1:200;
  let input = $state('');
  let secondary = $state('');
  let mode = $state(options[utility.id]?.[0]??'');
  let number = $state<number|undefined>(defaultNumber(utility.id));
  let extra = $state<number|undefined>(0);
  let flag = $state(utility.id==='random-picker');
  let inputEl: HTMLTextAreaElement;
  let randomOutput = $state<UtilityResult | null>(null);
  let randomKey = $state('');
  let randomError = $state('');
  let message = $state('');
  const isRandom = $derived(id==='random-picker'||(id==='sort-lines'&&mode==='Shuffle'));
  const key = $derived(JSON.stringify([input,secondary,mode,number,extra,flag]));
  const settings = $derived({mode,number,extra,secondary,flag});
  const computation = $derived.by(()=>{
    if(isRandom) return {data:randomKey===key?randomOutput:null,error:randomKey===key?randomError:''};
    if(!input.trim() && !secondary.trim()) return {data:null,error:''};
    if(num&&number===undefined) return {data:null,error:'Enter a valid number.'};
    if(id==='speech-duration'&&extra===undefined)return {data:null,error:'Enter the pause allowance.'};
    try{return {data:runUtility(id,input,settings),error:''};}
    catch(err){return {data:null,error:err instanceof Error?err.message:'Unable to process this input.'};}
  });
  const output = $derived(computation.data?.text??'');
  function draw(){
    randomKey=key;randomError='';randomOutput=null;
    try{if(num&&number===undefined)throw new Error('Enter a valid number.');randomOutput=runUtility(id,input,settings);}
    catch(err){randomError=err instanceof Error?err.message:'Unable to process this list.';}
  }
  function sample(){
    input=utility.example;secondary=id==='text-compare'?'The meeting is on Friday.\nBring a notebook.':id==='keyword-density'?'hosting':'';
    mode=id==='whatsapp-formatter'?'Bold':options[id]?.[0]??'';number=defaultNumber(id);extra=0;flag=id==='random-picker';
    randomOutput=null;randomError='';message='Example loaded.';
  }
  function reset(){
    input='';secondary='';mode=options[id]?.[0]??'';number=defaultNumber(id);extra=0;flag=id==='random-picker';randomOutput=null;randomError='';message='';
  }
  function applySelection(){
    if(!inputEl||!input)return;
    const start=inputEl.selectionStart,end=inputEl.selectionEnd;
    if(mode==='As written')return;
    const formatted=start!==end?input.slice(0,start)+whatsappFormat(input.slice(start,end),mode)+input.slice(end):whatsappFormat(input,mode);
    if(formatted.length>LOCAL_INPUT_LIMIT){message='Formatting would exceed the input limit.';return;}
    input=formatted;
    mode='As written';message='Formatting applied to the selection (or whole message).';
  }
  async function copy(){
    try {await copyText(output);message='Copied to clipboard.';}catch{message='Select and copy the result manually.';}
  }
  function download(){
    const url=URL.createObjectURL(new Blob([output],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=`quickietime-${id}-${Date.now()}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message='Downloaded text file.';
  }
</script>

<section class="utility-workspace" id="try-tool" aria-label={utility.name}>
  <div class="utility-panel">
    <div class="topline"><span class="flag">● FREE · LOCAL ONLY</span><button type="button" class="secondary" onclick={sample}>Load example</button></div>
    <label for="utility-input">{utility.inputLabel}</label>
    <textarea id="utility-input" bind:this={inputEl} bind:value={input} maxlength={LOCAL_INPUT_LIMIT} rows="8" placeholder={utility.example}></textarea>
    <p class="hint">{input.length.toLocaleString()} / {LOCAL_INPUT_LIMIT.toLocaleString()} input characters</p>
    {#if secondaryLabel}
      <label for="utility-secondary">{secondaryLabel}</label>
      <textarea id="utility-secondary" bind:value={secondary} maxlength={id==='keyword-density'?200:LOCAL_INPUT_LIMIT} rows={id==='keyword-density'?2:6}></textarea>
    {/if}
    {#if choices.length}
      <label for="utility-mode">{id==='military-time'?'Direction':id==='reading-time'?'Input type':'Mode'}</label>
      <select id="utility-mode" bind:value={mode}>{#each choices as choice}<option value={choice}>{choice}</option>{/each}</select>
    {/if}
    {#if id==='whatsapp-formatter'}
      <button type="button" class="secondary" disabled={!input||mode==='As written'} onclick={applySelection}>Apply to selected text</button>
      <p class="hint">Select text in the input to apply formatting to just that portion. With no selection, format the whole message.</p>
    {/if}
    {#if num}
      <label for="utility-number">{speed?'Words per minute':id==='text-repeater'?'Repetitions':'Number to pick'}</label>
      <input id="utility-number" type="number" min={speed?50:1} max={speed?1000:100} step="1" bind:value={number}/>
    {/if}
    {#if id==='speech-duration'}
      <label for="utility-pauses">Extra pause time (seconds)</label>
      <input id="utility-pauses" type="number" min="0" max="3600" step="1" bind:value={extra}/>
    {/if}
    {#if flags[id]}<label class="check"><input type="checkbox" bind:checked={flag}/>{flags[id]}</label>{/if}
    {#if isRandom}<button type="button" class="primary-button" disabled={!input.trim()} onclick={draw}>{id==='random-picker'?'Pick randomly':'Shuffle lines'}</button>{/if}
    <button type="button" class="secondary" onclick={reset}>Reset</button>
    <p class="hint">No login, credits, upload or AI call. The input is processed in this browser.</p>
  </div>
  <div class="utility-panel result-panel">
    <h2>Your result</h2>
    {#if computation.error}<p role="status" class="error">{computation.error}</p>{/if}
    {#if computation.data?.stats?.length}
      <div class="stats">
        {#each computation.data.stats as stat}<div><strong>{stat.value}</strong><span>{stat.label}</span></div>{/each}
      </div>
    {/if}
    {#if id==='text-compare' && output}
      <pre class="diff" aria-label="Text differences">{#each output.split('\n') as line}<span class:added={line.startsWith('+ ')} class:removed={line.startsWith('- ')}>{line}</span>{/each}</pre>
    {:else}
      <label for="utility-output">Copy-ready output</label>
      <textarea id="utility-output" readonly rows="8" value={output} placeholder={isRandom?'Press the button to generate a result.':'Your result appears here as you type.'}></textarea>
    {/if}
    {#if id==='whatsapp-formatter'&&output}
      <p class="hint">Preview (the WhatsApp app may display some styles differently)</p>
      <div class="preview"><WhatsAppPreview text={output} /></div>
    {/if}
    <div class="actions">
      <button type="button" class="primary-button" disabled={!output} onclick={copy}>Copy result</button>
      <button type="button" class="secondary" disabled={!output} onclick={download}>Download TXT</button>
    </div>
    <p role="status" class="hint">{message}</p>
  </div>
</section>
<style>
  .utility-workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem;margin:1rem 0 2rem;scroll-margin-top:1.5rem}
  .utility-panel{min-width:0;display:flex;flex-direction:column;gap:.65rem;padding:clamp(.85rem,3vw,1.5rem);background:var(--panel);border:1px solid var(--border);border-radius:1rem}
  .result-panel{background:var(--muted)}.topline,.actions{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}.topline{justify-content:space-between}.flag{font-size:.75rem;font-weight:700;color:var(--link-color)}
  label{font-weight:650;font-size:.9rem}textarea,select,input:not([type=checkbox]){width:100%;min-width:0;padding:.75rem;border:1px solid var(--border);border-radius:.6rem;background:var(--panel);color:var(--ink);font:inherit}
  textarea{resize:vertical}.check{display:flex;gap:.5rem;align-items:center}.secondary{padding:.55rem .8rem;border:1px solid var(--border);background:var(--panel);border-radius:.6rem;color:var(--ink);font-weight:650;cursor:pointer}
  button:disabled{opacity:.45;cursor:not-allowed}.hint{font-size:.85rem;color:var(--subtle);margin:.1rem 0}.error{font-size:.9rem;border-left:3px solid #d56b4c;padding-left:.65rem}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7rem),1fr));gap:.5rem}
  .stats div{padding:.7rem;background:var(--panel);border:1px solid var(--border);border-radius:.6rem}.stats strong,.stats span{display:block;overflow-wrap:anywhere}.stats span{font-size:.75rem;color:var(--subtle)}
  .diff{white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid var(--border);padding:.65rem;border-radius:.6rem;background:var(--panel);font-size:.85rem;max-height:24rem;overflow:auto}
  .diff span{display:block}.diff .added{background:#d7f3dc;color:#174b23}.diff .removed{background:#fbd8d3;color:#76271e}.preview{background:var(--panel);padding:.8rem;border-radius:.6rem;white-space:pre-wrap;overflow-wrap:anywhere}
  :is(button,input,select,textarea):focus-visible{outline:2px solid var(--ink);outline-offset:2px}
  @media(max-width:740px){.utility-workspace{grid-template-columns:1fr}}
</style>
