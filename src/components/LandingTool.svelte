<script lang="ts">
  import { getExtraTool } from '@/lib/extra-tools';
  import { validThread } from '@/lib/thread';
  import { onMount, tick } from 'svelte';
  import { countCharacters, fitsCharacterLimit } from '@/lib/character-count';
  import { defaultBrief, inputLimit, isCharacterTool, type Brief, type Entry } from '@/lib/config';
  import { api, local, persist } from '@/lib/client';
  import { copyText } from '@/lib/clipboard';
  import { toolLandings, type LandingExample, type LandingTool, type VoiceDirection } from '@/lib/tool-landings';
  import { trackToolEvent } from '@/src/lib/tool-analytics';

  let { tool }: { tool: LandingTool } = $props();
  const extraTool = $derived(getExtraTool(tool));
  const content = $derived(toolLandings[tool]);
  let idea = $state('');
  let taskOption = $state(getExtraTool(tool)?.options[0] ?? '');
  let context = $state('');
  let tone = $state<Brief['tones'][number]>(isCharacterTool(tool) || getExtraTool(tool) ? 'Clear' : 'Polite');
  let maxCharacters = $state<number | undefined>(tool === 'tweet-writer' ? 280 : 160);
  let hashtags = $state(false);
  let generated = $state(false);
  let direction = $state<VoiceDirection>('passive-to-active');
  let channel = $state<Brief['channel']>('email');
  let busy = $state(false);
  let authenticated = $state(false);
  let remaining = $state<number | null>(null);
  let output = $state('');
  let note = $state('');
  let error = $state('');
  let creditError = $state(false);
  let message = $state('');
  let copiedResult = false;
  let outputHeading: HTMLHeadingElement;
  let input: HTMLTextAreaElement;
  const limited = $derived(isCharacterTool(tool));
  const weighted = $derived(tool === 'tweet-writer');
  const presets = $derived(weighted ? [100, 140, 280, 500, 1000] : [50, 100, 160, 280, 500]);
  const validTarget = $derived(Number.isInteger(maxCharacters) && (maxCharacters ?? 0) >= 1 && (maxCharacters ?? 0) <= 2000);
  const fixedLimit = $derived(tool==='social-bio-shortener'?Number(taskOption):extraTool?.characterLimit);
  const thread = $derived(tool==='twitter-thread');
  const draftCount = $derived(limited || fixedLimit ? countCharacters(output, weighted) : 0);
  const draftFits = $derived(limited ? validTarget && fitsCharacterLimit(output,maxCharacters!,weighted) : fixedLimit ? fitsCharacterLimit(output,fixedLimit,false) : thread ? validThread(output, Number(taskOption)) : true);
  const max = $derived(inputLimit(tool, authenticated));
  const signup = $derived('/auth?return_to=' + encodeURIComponent('/tools/' + tool + '#try-tool'));

  onMount(() => {
    api<{ authenticated: boolean; remaining: number }>('usage').then(usage => {
      authenticated = usage.authenticated;
      remaining ??= usage.remaining;
    }).catch(() => {});
  });

  function loadExample(example: LandingExample) {
    idea = example.input;
    context = example.context || '';
    if(example.taskOption) taskOption = example.taskOption;
    direction = example.direction || 'passive-to-active';
    if (example.maxCharacters !== undefined) maxCharacters = example.maxCharacters;
    error = '';
    creditError = false;
    message = '';
    input?.focus();
  }

  async function generate(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    if (limited && !validTarget) { error = 'Choose a whole character limit from 1 to 2,000.'; return; }
    if (idea.trim().length < 2 || idea.length > max) {
      error = 'Enter at least two characters within the limit.';
      input?.focus();
      return;
    }
    busy = true;
    error = '';
    creditError = false;
    message = '';
    const payload: Brief = {
      ...defaultBrief(tool),
      idea: idea.trim(),
      context: tool === 'active-voice' && direction === 'active-to-passive' ? '' : context.trim(),
      tones: [tool === 'active-voice' ? 'Clear' : tone],
      channel: tool === 'reply' ? channel : 'general',
      length: tool === 'active-voice' || limited || extraTool ? 'standard' : 'short',
      ...(extraTool ? { taskOption, format: 'plain' as const } : {}),
      ...(limited ? { maxCharacters, format: 'plain' as const, hashtags: weighted && hashtags } : {}),
      ...(tool === 'active-voice' ? { voiceDirection: direction } : {}),
    };
    try {
      const data = await api<{ entry: Entry; remaining: number }>('generate', payload);
      const result = data.entry?.results?.[0];
      if (!result?.text?.trim()) throw new Error('No draft was returned. Please try again.');
      output = result.text;
      generated = true;
      note = tool === 'active-voice' || extraTool ? result.angle : '';
      if (typeof data.remaining === 'number') remaining = data.remaining;
      if (!authenticated) {
        try { persist('qt-history', [data.entry, ...local<Entry[]>('qt-history', []).slice(0, 49)]); } catch {}
      }
      copiedResult = false;
      trackToolEvent('qt_tool_generation_completed', tool);
      message = 'Your result is ready.';
      await tick();
      outputHeading?.focus();
    } catch (err) {
      const failure = err as Error & { code?: string };
      creditError = failure.code === 'RATE_LIMIT';
      error = failure.message || 'Couldn’t generate a draft. Please try again.';
    } finally {
      busy = false;
    }
  }

  async function copy() {
    if (!draftFits || !output.trim()) return;
    try {
      await copyText(output);
      message = 'Copied to clipboard.';
      if (!copiedResult && generated) {
        trackToolEvent('qt_tool_result_copied', tool);
        copiedResult = true;
      }
    } catch {
      message = 'Couldn’t access the clipboard. Select and copy the text manually.';
    }
  }
</script>

<section class="landing-workspace" id="try-tool" aria-labelledby="landing-tool-heading">
  <div class="landing-form-panel">
    <h2 id="landing-tool-heading">{tool === 'active-voice' ? 'Convert a sentence' : weighted ? 'Compose a tweet' : limited ? 'Shorten to fit' : 'Create your draft'}</h2>
    <div class="landing-chips" aria-label="Load an example">
      {#each content.examples as example (example.label)}
        <button type="button" onclick={() => loadExample(example)} disabled={busy}>{example.label}</button>
      {/each}
    </div>

    <form onsubmit={generate}>
      <fieldset disabled={busy}>
        {#if tool === 'active-voice'}
          <label for="qt-direction">Conversion direction</label>
          <select id="qt-direction" bind:value={direction}>
            <option value="passive-to-active">Passive to active</option>
            <option value="active-to-passive">Active to passive</option>
          </select>
        {/if}
        <label for="qt-landing-input">{content.inputLabel}</label>
        <textarea id="qt-landing-input" bind:this={input} bind:value={idea} placeholder={content.placeholder} required minlength="2" maxlength={max} rows="5" aria-describedby="qt-landing-count"></textarea>
        <p class="landing-count" id="qt-landing-count">{idea.length} / {max.toLocaleString('en-US')} characters</p>

        {#if extraTool}
          <label for="qt-task-option">{extraTool.optionLabel}</label>
          <select id="qt-task-option" bind:value={taskOption}>
            {#each extraTool.options as option}<option value={option}>{option}</option>{/each}
          </select>
          <p class="landing-small">{thread ? 'Each numbered post must fit 280 X weighted characters.' : fixedLimit ? 'Checked maximum: '+fixedLimit+' characters.' : 'One focused draft, up to '+extraTool.wordLimit+' words.'}</p>
        {/if}
        {#if limited}
          <div class="length-settings">
            <label for="qt-max-characters">Maximum {weighted ? 'weighted ' : ''}characters</label>
            <div class="landing-chips presets" aria-label="Character limit presets">
              {#each presets as preset}
                <button type="button" class:chosen={maxCharacters === preset} aria-pressed={maxCharacters === preset} onclick={() => maxCharacters = preset}>{preset}</button>
              {/each}
            </div>
            <input id="qt-max-characters" type="number" min="1" max="2000" step="1" required bind:value={maxCharacters} />
            <p class="landing-small">{weighted ? '280 is the standard X limit. Above 280 requires long-post eligibility; this tool caps custom targets at 2,000.' : 'Spaces and line breaks count. Choose any whole number from 1–2,000.'}</p>
            <p class="landing-small">Source: {countCharacters(idea, weighted)} {weighted ? 'weighted ' : ''}characters. <button type="button" class="draft-link" onclick={() => { output = idea; generated = false; message = ''; }}>Check as draft</button></p>
          </div>
        {/if}

        {#if tool === 'active-voice'}
          {#if direction === 'passive-to-active'}
            <label for="qt-context">Known actor <span>(optional)</span></label>
            <input id="qt-context" bind:value={context} maxlength="120" placeholder="Who did the action? Add only if known." />
          {/if}
        {:else}
          <label for="qt-context">{extraTool ? 'Context or details to keep' : limited ? 'Details to keep' : tool === 'reply' ? 'What do you want to say?' : 'Reason or alternative'} <span>(optional)</span></label>
          <textarea id="qt-context" bind:value={context} maxlength="500" rows="2" placeholder={extraTool || limited ? 'Names, numbers, preferences or other essential details.' : tool === 'reply' ? 'Add confirmed details and any next steps.' : 'Leave blank if you prefer not to give a reason.'}></textarea>
          <div class="landing-options">
            <div>
              <label for="qt-tone">Tone</label>
              <select id="qt-tone" bind:value={tone}>
                {#if limited || extraTool}<option value="Concise">Concise</option><option value="Professional">Professional</option><option value="Witty">Witty</option>{/if}
                <option value="Polite">Polite</option>
                <option value="Warm">Warm</option>
                <option value="Clear">Clear and firm</option>
              </select>
            </div>
            {#if tool === 'reply'}
              <div>
                <label for="qt-channel">Channel</label>
                <select id="qt-channel" bind:value={channel}>
                  <option value="email">Email</option>
                  <option value="support">Support ticket</option>
                  <option value="chat">Chat</option>
                </select>
              </div>
            {/if}
          </div>
          {#if weighted}<label class="hashtag"><input type="checkbox" bind:checked={hashtags} /> Suggest relevant hashtags</label>{/if}
        {/if}
      </fieldset>

      {#if error}
        <p class="landing-error" role="alert">{error}</p>
        {#if creditError && !authenticated}
          <a href={signup} onclick={() => trackToolEvent('qt_tool_signup_clicked', tool)}>Sign in for 20 daily credits</a>
        {/if}
      {/if}
      <button class="primary-button landing-submit" type="submit" disabled={busy}>{busy ? 'Working…' : content.action}</button>
      <p class="landing-small">{remaining === null ? '5 free daily credits for guests.' : remaining + ' credits available.'} One credit per draft unless you enabled your own provider.</p>
      <p class="landing-small">Generation sends your text to the AI provider. Remove private details before pasting.</p>
    </form>
  </div>

  <div class="landing-result-panel" aria-busy={busy}>
    <h2 bind:this={outputHeading} tabindex="-1">{tool === 'active-voice' ? 'Converted text' : weighted ? 'Your tweet draft' : limited ? 'Shortened text' : extraTool ? 'Your result' : 'Your reply draft'}</h2>
    {#if output || limited}
      <label for="qt-output">Review and edit before sharing</label>
      <textarea id="qt-output" rows="7" bind:value={output} maxlength="8000" placeholder={limited ? 'Generate or paste text here to check its length for free.' : ''}></textarea>
      {#if limited}
        <div class="length-status" class:over={!draftFits && !!output.trim()}>
          <strong>{draftCount} / {validTarget ? maxCharacters : '—'} {weighted ? 'weighted ' : ''}characters</strong>
          {#if validTarget}<span>{draftCount <= maxCharacters! ? (maxCharacters! - draftCount) + ' remaining' : (draftCount - maxCharacters!) + ' over limit'}</span>{/if}
        </div>
        {#if validTarget}<progress aria-label="Character budget used" max={maxCharacters} value={Math.min(draftCount, maxCharacters!)}></progress>{/if}
        {#if output.trim() && !draftFits}<p class="landing-small" role="status">The draft does not fit the selected limit or contains unsupported characters. Edit before copying.</p>{/if}
      {/if}
      {#if fixedLimit}<p class="length-status" class:over={!draftFits}>{draftCount} / {fixedLimit} characters {draftFits?'· Fits':'· Edit to fit'}</p>{/if}
      {#if thread && output}
        <div class="thread-list">
          {#each output.split(/\r?\n/u).filter(line=>line.trim()) as post,index}
            <div><span>Post {index+1} · {countCharacters(post,true)} / 280 weighted characters</span><p>{post}</p><button class="secondary-button" type="button" disabled={!draftFits} onclick={async()=>{try{await copyText(post);message='Post copied.';}catch{message='Select and copy manually.';}}}>Copy post {index+1}</button></div>
          {/each}
          {#if !draftFits}<p class="landing-small">Check the numbering and character limit of every post before copying.</p>{/if}
        </div>
      {/if}
      {#if note}<p class="landing-small">{note}</p>{/if}
      <button class="primary-button" type="button" onclick={copy} disabled={!output.trim() || busy || !draftFits}>Copy text</button>
      {#if !authenticated && generated}
        <p class="landing-small">Want to save future drafts to an account? <a href={signup} onclick={() => trackToolEvent('qt_tool_signup_clicked', tool)}>Sign in for 20 daily credits.</a></p>
      {/if}
    {:else}
      <p class="landing-small">Your result will appear here. To see how it works, load an example and run the tool.</p>
    {/if}
    <p role="status" class="landing-small">{message}</p>
  </div>
</section>

<style>
  .landing-workspace { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); gap:1rem; margin:1.5rem 0 2.5rem; scroll-margin-block-start:1.5rem; }
  .landing-form-panel,.landing-result-panel { min-width:0; padding:clamp(1rem,3vw,1.65rem); border:1px solid var(--border); border-radius:1rem; background:var(--panel); }
  .landing-result-panel { background:var(--muted); }
  .landing-workspace h2 { font-size:1.32rem; margin:0 0 1rem; }
  .landing-workspace form,.landing-workspace fieldset { display:grid; gap:.55rem; min-width:0; }
  .landing-workspace fieldset { border:0; margin:0; padding:0; }
  .landing-workspace label { display:block; font-size:.94rem; font-weight:700; }
  .landing-workspace label span,.landing-small,.landing-count { color:var(--subtle); font-weight:400; }
  .landing-workspace :is(input,textarea,select) { width:100%; min-width:0; padding:.65rem .75rem; border:1px solid var(--border); border-radius:.55rem; color:var(--ink); background:var(--panel); font:inherit; line-height:1.45; }
  .landing-workspace :is(textarea,select,input,button,a):focus-visible { outline:2px solid var(--ink); outline-offset:3px; }
  .landing-workspace textarea { resize:vertical; }
  .landing-chips { display:flex; flex-wrap:wrap; gap:.4rem; margin-bottom:.85rem; }
  .landing-chips button { min-height:2.75rem; padding:.35rem .65rem; border:1px solid var(--border); border-radius:.6rem; background:var(--muted); color:var(--ink); font-size:.875rem; text-align:left; }
  .landing-chips button:hover { border-color:var(--link-color); }
  .landing-options { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.6rem; }
  .landing-count,.landing-small { margin:.2rem 0; font-size:.875rem; }
  .landing-count { text-align:right; }
  .landing-submit { justify-self:start; margin-top:.4rem; }
  .landing-result-panel button { margin-top:.55rem; }
  .landing-workspace a { text-decoration:underline; text-underline-offset:.2em; }
  .landing-error { color:var(--ink); border-inline-start:3px solid #d56b4c; padding-inline-start:.65rem; margin:.35rem 0; }
  .thread-list {display:grid;gap:.5rem;margin:.7rem 0;}
  .thread-list>div {background:var(--panel);border:1px solid var(--border);padding:.7rem;border-radius:.6rem;overflow-wrap:anywhere;}
  .thread-list span {font-size:.8rem;color:var(--subtle);}
  .length-settings { display:grid; gap:.5rem; margin:.4rem 0; }
  .presets {margin:0;}
  .presets button.chosen { background:var(--ink); color:var(--panel); border-color:var(--ink); }
  .landing-workspace .hashtag {display:flex;gap:.5rem;align-items:center;}
  .landing-workspace .hashtag input {width:auto;}
  .draft-link {text-decoration:underline; text-underline-offset:.2em;}
  .length-status {display:flex;flex-wrap:wrap;justify-content:space-between;gap:.4rem; font-size:.9rem;margin:.5rem 0;}
  .length-status.over {color:#d56b4c;}
  progress {width:100%;height:.5rem;accent-color:var(--link-color);}
  @media(max-width:740px) { .landing-workspace { grid-template-columns:1fr; } }
</style>
