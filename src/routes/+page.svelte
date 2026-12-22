<script lang="ts">
  import { assess, demo, emptyProfile, limits, roles } from '../lib/rater';
  import type { Profile, RoleKey } from '../lib/rater';
  import './workshop.css';

  let profile = $state<Profile>({ ...demo });
  let baseline = $state<Profile | null>({ ...demo });
  let role = $state<RoleKey>('frontend');
  let customTerms = $state('');
  let mode = $state<'report' | 'preview'>('report');
  let isExample = $state(true);
  let notice = $state('');
  const sections = [
    { key: 'headline', label: 'Headline', placeholder: 'e.g. Frontend developer for accessible web apps', rows: 1 },
    { key: 'about', label: 'About', placeholder: 'What do you do, what have you done, and what are you looking for next?', rows: 4 },
    { key: 'experience', label: 'Experience', placeholder: 'One achievement per line. What did you do, and what changed?', rows: 4 }
  ] as const;
  const result = $derived(assess(profile, role, customTerms));
  const before = $derived(baseline ? assess(baseline, role, customTerms) : null);
  const difference = $derived(result.score !== null && before?.score != null ? result.score - before.score : null);

  function loadExample() {
    profile = { ...demo }; baseline = { ...demo }; role = 'frontend'; customTerms = '';
    isExample = true; mode = 'report'; notice = 'Fictional example loaded.';
  }
  function clearEditor() {
    profile = { ...emptyProfile }; baseline = null; customTerms = ''; isExample = false;
    mode = 'report'; notice = 'Profile text and saved comparison cleared.';
  }
  function rememberBefore() {
    baseline = { ...profile }; mode = 'preview'; notice = 'Current draft saved as Before in this tab.';
  }
  function jumpTo(field: keyof Profile) { document.getElementById(field)?.focus(); }
</script>

<svelte:head>
  <title>LinkedIn Profile Rater | Profile Workshop</title>
  <meta name="description" content="Edit a LinkedIn profile and see how the draft reads against a target role. A private, browser-only workshop." />
  <meta name="theme-color" content="#f6f4ee" />
</svelte:head>

<a class="skip" href="#editor-title">Skip to the editor</a>
<header class="top"><div class="wrap top-inner">
  <div class="wordmark"><span class="mark" aria-hidden="true"><svg viewBox="0 0 32 32" width="25" height="25"><path d="M6 22h5v4H6zm7-7h5v11h-5zm7-8h5v19h-5z" fill="currentColor"/><path d="m5 13 6-4 5 1 7-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Profile Workshop</div>
  <div class="privacy"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg> Private by design</div>
</div></header>
<main class="wrap">
  <section class="hero" aria-labelledby="page-title">
    <div class="eyebrow"><span class="dot"></span> LINKEDIN PROFILE RATER</div>
    <h1 id="page-title">Give your profile<br class="hero-break" /> <em>a clearer story.</em></h1>
    <p>See how your headline, About and experience read for the role you want. Get up to three edits you can make right now.</p>
    <div class="hero-note" aria-hidden="true"><span>01 / THE WORKSHOP</span><svg viewBox="0 0 86 37" width="78" height="34"><path d="M2 25c18 7 46 3 67-12m-19-3c9 2 18 2 23 0-3 5-5 10-6 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  </section>
  <div class="workbench">
    <section class="card editor" aria-labelledby="editor-title">
      <div class="card-top"><div><p class="section-tag">01 / WRITE</p><h2 id="editor-title" tabindex="-1">Your draft</h2></div>
        <div class="draft-actions"><button class="button light" onclick={loadExample}>Load example</button><button class="button plain" onclick={clearEditor}>Clear</button></div>
      </div>
      {#if isExample}<p class="example"><span aria-hidden="true">✳</span> Fictional example loaded. Edit it or clear it to use your own text.</p>{/if}
      <div class="field role">
        <label for="role">Target role</label>
        <select id="role" bind:value={role}>
          {#each Object.entries(roles) as [key, item]}<option value={key}>{item.label}</option>{/each}
        </select>
        {#if role === 'custom'}
          <label class="sub-label" for="role-terms">Role terms</label>
          <input id="role-terms" bind:value={customTerms} maxlength="240" placeholder="e.g. project planning, budgets, logistics" autocomplete="off" />
          <p class="hint">Add up to 12 terms, separated by commas. Role fit waits until you add terms.</p>
        {/if}
      </div>
      {#each sections as section}
        <div class="field">
          <div class="label-row"><label for={section.key}>{section.label}</label><span aria-hidden="true">{profile[section.key].length} / {limits[section.key]}</span></div>
          {#if section.key === 'headline'}
            <input id={section.key} bind:value={profile[section.key]} maxlength={limits[section.key]} placeholder={section.placeholder} autocomplete="off" />
          {:else}
            <textarea id={section.key} bind:value={profile[section.key]} maxlength={limits[section.key]} placeholder={section.placeholder} rows={section.rows} autocomplete="off"></textarea>
          {/if}
        </div>
      {/each}
      <div class="editor-bottom"><p class="hint">Changes stay in this tab. Refreshing resets the draft.</p><button class="button light" onclick={rememberBefore} disabled={!result.fields}>Save as Before</button></div>
      <div class="sr-only" role="status">{notice}</div>
    </section>
    <section class="card report" aria-labelledby="report-title">
      <div class="card-top report-top"><div><p class="section-tag">02 / REVIEW</p><h2 id="report-title">Your report</h2></div><span class="live"><span class="dot"></span> LIVE</span></div>
      <div class="modes" aria-label="Report view"><button type="button" class={{ active: mode === 'report' }} aria-pressed={mode === 'report'} onclick={() => (mode = 'report')}>Score &amp; edits</button><button type="button" class={{ active: mode === 'preview' }} aria-pressed={mode === 'preview'} onclick={() => (mode = 'preview')}>Before &amp; after</button></div>
      {#if mode === 'report'}
        <div class="score-card">
          <div class="gauge" aria-hidden="true">
            <svg viewBox="0 0 120 120" width="120" height="120"><circle cx="60" cy="60" r="52" class="track"/><circle cx="60" cy="60" r="52" pathLength="100" stroke-dasharray={`${result.score ?? 0} 100`} transform="rotate(-90 60 60)" class="progress" /></svg>
            <div class="gauge-copy"><strong data-testid="score">{result.score ?? '–'}</strong><span>/ 100</span></div>
          </div>
          <div><p class="score-kicker">PROFILE SCORE {result.score === null ? '' : `${result.score} / 100`}</p>
            <h3>{result.score === null ? 'Ready when you are' : result.score >= 82 ? 'A strong draft' : result.score >= 55 ? 'A solid start' : 'Room to grow'}</h3>
            <p>{result.score === null ? 'Enter any section to get your first score.' : 'A writing check, not a judgement of you or a prediction of hiring results.'}</p></div>
        </div>
        <div class="metrics">
          {#each result.metrics as metric}
            <div class="metric"><div><span id={`metric-${metric.key}`}>{metric.label}</span><strong>{metric.score ?? '–'}<small>{metric.score === null ? '' : ' / 100'}</small></strong></div>
            <progress value={metric.score ?? 0} max="100" aria-labelledby={`metric-${metric.key}`} aria-valuetext={metric.score === null ? 'Not scored yet' : `${metric.score} out of 100`}></progress><p>{metric.detail}</p></div>
          {/each}
        </div>
        <div class="edits"><h3>{result.edits.length > 0 ? 'What to change next' : 'No priority edits flagged'}</h3>
          {#if result.edits.length}
            <ol>{#each result.edits as edit, i}<li><span class="edit-num" aria-hidden="true">0{i + 1}</span><div><button class="edit-link" onclick={() => jumpTo(edit.field)}>{edit.title} <span aria-hidden="true">↗</span></button><p>{edit.detail}</p></div></li>{/each}</ol>
          {:else}<p class="hint">Read your draft aloud and check that every example is accurate and specific.</p>{/if}
        </div>
      {:else}
        <div class="compare-title"><h3>See what changed</h3><p class="hint">Save your current draft as Before, then edit it in Your draft. The same role is used for both scores.</p></div>
        {#if difference !== null}<p class="delta">{difference === 0 ? 'No score change yet' : `${difference > 0 ? '+' : '−'}${Math.abs(difference)} ${Math.abs(difference) === 1 ? 'point' : 'points'}`}</p>{/if}
        <div class="comparison">
          {#each [{ label: 'Before', draft: baseline, score: before?.score }, { label: 'After', draft: profile, score: result.score }] as column}
            <div class="compare-column"><h4>{column.label} <span>{column.score ?? '–'} / 100</span></h4>
            {#if column.draft}
              {#each sections as section}<p class="preview-label">{section.label}</p><p class="preview-copy">{column.draft[section.key].trim() || 'Nothing entered'}</p>{/each}
            {:else}<p class="hint">No version saved. Use Save as Before to start.</p>{/if}</div>
          {/each}
        </div>
      {/if}
      <details class="method"><summary>How scoring works</summary><p>Clarity (35%), role fit (30%) and evidence of impact (35%) use simple English-language rules. If you choose Custom role and leave its terms blank, role fit is omitted and the other two checks carry equal weight. Matches are clues for editing. A high score does not verify any claim or necessarily make a better profile.</p></details>
    </section>
  </div>
  <footer><span>Profile Workshop is independent and is not affiliated with LinkedIn.</span><span>No login, uploads, analytics or saved profile data.</span></footer>
</main>
