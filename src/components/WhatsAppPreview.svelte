<script lang="ts">
  let { text }: { text: string } = $props();
  function inline(line:string){
    const parts:{kind:string;value:string}[]=[];const re=/```([^`]+)```|\*([^*]+)\*|_([^_]+)_|~([^~]+)~/gu;
    let last=0;
    for(const m of line.matchAll(re)){const i=m.index??0;if(i>last)parts.push({kind:'plain',value:line.slice(last,i)});
      const kinds=['code','bold','italic','strike'];const match=m.slice(1).findIndex(v=>v!==undefined);parts.push({kind:kinds[match],value:m[match+1]});last=i+m[0].length;}
    if(last<line.length)parts.push({kind:'plain',value:line.slice(last)});return parts;
  }
</script>
<div aria-label="Message formatting preview">
  {#each text.split(/\r?\n/u) as line}
    <div class:quote={line.startsWith('> ')} class="preview-line">
      {#if line.startsWith('- ')}• {/if}
      {#each inline(line.startsWith('> ')||line.startsWith('- ')?line.slice(2):line) as part}
        {#if part.kind==='bold'}<strong>{part.value}</strong>{:else if part.kind==='italic'}<em>{part.value}</em>{:else if part.kind==='strike'}<s>{part.value}</s>{:else if part.kind==='code'}<code>{part.value}</code>{:else}{part.value}{/if}
      {/each}
    </div>
  {/each}
</div>
<style>.preview-line{min-height:1.5em;white-space:pre-wrap;overflow-wrap:anywhere}.quote{border-left:3px solid var(--border);padding-left:.5rem;color:var(--subtle)}code{font-family:monospace;background:var(--muted);border-radius:.2em}</style>
