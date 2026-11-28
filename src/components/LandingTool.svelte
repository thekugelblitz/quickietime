<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { defaultBrief, inputLimit, type Brief, type Entry } from '@/lib/config';
  import { api, local, persist } from '@/lib/client';
  import { copyText } from '@/lib/clipboard';
  import { toolLandings, type LandingExample, type LandingTool, type VoiceDirection } from '@/lib/tool-landings';
  import { trackToolEvent } from '@/src/lib/tool-analytics';

  let { tool }: { tool: LandingTool } = $props();
  const content = $derived(toolLandings[tool]);
  let idea = $state('');
  let context = $state('');
  let tone = $state<Brief['tones'][number]>('Polite');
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
    direction = example.direction || 'passive-to-active';
    error = '';
    creditError = false;
    message = '';
    input?.focus();
  }

  async function generate(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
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
      length: tool === 'active-voice' ? 'standard' : 'short',
      ...(tool === 'active-voice' ? { voiceDirection: direction } : {}),
    };
    try {
      const data = await api<{ entry: Entry; remaining: number }>('generate', payload);
      const result = data.entry?.results?.[0];
      if (!result?.text?.trim()) throw new Error('No draft was returned. Please try again.');
      output = result.text;
      note = tool === 'active-voice' ? result.angle : '';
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
    try {
      await copyText(output);
      message = 'Copied to clipboard.';
      if (!copiedResult) {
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
    <h2 id="landing-tool-heading">{tool === 'active-voice' ? 'Convert a sentence' : 'Create your draft'}</h2>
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

        {#if tool === 'active-voice'}
          {#if direction === 'passive-to-active'}
            <label for="qt-context">Known actor <span>(optional)</span></label>
            <input id="qt-context" bind:value={context} maxlength="120" placeholder="Who did the action? Add only if known." />
          {/if}
        {:else}
          <label for="qt-context">{tool === 'reply' ? 'What do you want to say?' : 'Reason or alternative'} <span>(optional)</span></label>
          <textarea id="qt-context" bind:value={context} maxlength="500" rows="2" placeholder={tool === 'reply' ? 'Add confirmed details and any next steps.' : 'Leave blank if you prefer not to give a reason.'}></textarea>
          <div class="landing-options">
            <div>
              <label for="qt-tone">Tone</label>
              <select id="qt-tone" bind:value={tone}>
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
    <h2 bind:this={outputHeading} tabindex="-1">{tool === 'active-voice' ? 'Converted text' : 'Your reply draft'}</h2>
    {#if output}
      <label for="qt-output">Review and edit before sharing</label>
      <textarea id="qt-output" rows="7" bind:value={output}></textarea>
      {#if note}<p class="landing-small">{note}</p>{/if}
      <button class="primary-button" type="button" onclick={copy} disabled={!output.trim() || busy}>Copy text</button>
      {#if !authenticated}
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
  @media(max-width:740px) { .landing-workspace { grid-template-columns:1fr; } }
</style>
