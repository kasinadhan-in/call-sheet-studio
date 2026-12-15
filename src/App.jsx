import { useEffect, useMemo, useState } from 'react';
import {
  STORAGE_KEY, encodeSheet, formatDate, formatTime,
  makeEmptySheet, readInitialSheet, sortSchedule,
} from './sheet.js';

const sampleSheet = () => ({
  production: 'Soulmates: Oru Saathukkudi Pranayam',
  shootDate: new Date().toISOString().slice(0, 10),
  location: 'Fort Kochi · Mattancherry, Kerala',
  generalCall: '06:30',
  scenes: [
    { id: 's1', sceneNumber: '12A', description: 'EXT. OLD HOUSE — VERANDAH', time: '08:00' },
    { id: 's2', sceneNumber: '14', description: 'INT. OLD HOUSE — LIVING ROOM', time: '10:45' },
    { id: 's3', sceneNumber: '18B', description: 'EXT. FERRY JETTY — EVENING', time: '15:30' },
  ],
  cast: [
    { id: 'c1', name: 'Aarav Menon', character: 'Karthik', callTime: '06:15' },
    { id: 'c2', name: 'Neha Thomas', character: 'Natasha', callTime: '07:00' },
    { id: 'c3', name: 'Rohan Das', character: 'Justin Davis', callTime: '10:00' },
  ],
});

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function App() {
  const initial = useMemo(() => readInitialSheet(), []);
  const [sheet, setSheet] = useState(initial.sheet);
  const [readOnly] = useState(initial.readOnly);
  const [notice, setNotice] = useState(initial.loadError);
  const [sceneDraft, setSceneDraft] = useState({ sceneNumber: '', description: '', time: '' });
  const [castDraft, setCastDraft] = useState({ name: '', character: '', callTime: '' });
  const [mobileTab, setMobileTab] = useState('edit');

  useEffect(() => {
    if (readOnly) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet));
    } catch {
      setNotice('Browser storage is unavailable. Keep a share link to preserve this sheet.');
    }
  }, [sheet, readOnly]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const schedule = useMemo(() => sortSchedule(sheet), [sheet]);
  const updateField = (field, value) => setSheet((current) => ({ ...current, [field]: value }));

  function addScene(event) {
    event.preventDefault();
    if (!sceneDraft.sceneNumber.trim() || !sceneDraft.description.trim() || !sceneDraft.time) {
      setNotice('Add a scene number, description and time first.');
      return;
    }
    setSheet((current) => ({ ...current, scenes: [...current.scenes, { ...sceneDraft, id: makeId() }] }));
    setSceneDraft({ sceneNumber: '', description: '', time: '' });
    setNotice('Scene added to the call sheet.');
  }

  function addCast(event) {
    event.preventDefault();
    if (!castDraft.name.trim() || !castDraft.character.trim() || !castDraft.callTime) {
      setNotice('Add the cast name, character and call time first.');
      return;
    }
    setSheet((current) => ({ ...current, cast: [...current.cast, { ...castDraft, id: makeId() }] }));
    setCastDraft({ name: '', character: '', callTime: '' });
    setNotice('Cast member added to the call sheet.');
  }

  function removeItem(kind, id) {
    setSheet((current) => ({
      ...current,
      [kind]: current[kind].filter((item) => item.id !== id),
    }));
  }

  async function shareSheet() {
    if (!sheet.shootDate || !sheet.location.trim()) {
      setNotice('Add the shoot date and location before sharing.');
      return;
    }
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('sheet', encodeSheet(sheet));
    try {
      await navigator.clipboard.writeText(url.toString());
      setNotice('Share link copied. Anyone with the link can open this sheet.');
    } catch {
      window.prompt('Copy this share link:', url.toString());
    }
  }

  function loadSample() {
    setSheet(sampleSheet());
    setNotice('Sample call sheet loaded. Replace it with your shoot details.');
  }

  function clearSheet() {
    if (!window.confirm('Clear this call sheet? This removes the saved details from this browser.')) return;
    setSheet(makeEmptySheet());
    setNotice('Call sheet cleared.');
  }

  return (
    <main className={`app-shell ${readOnly ? 'shared-mode' : ''}`}>
      <header className="topbar no-print">
        <a className="brand" href="/" aria-label="Calltime home">
          <span className="brand-mark">CT<span>↗</span></span>
          <span className="brand-name">CALLTIME <i>/</i> SHEET STUDIO</span>
        </a>
        <div className="topbar-right">
          {readOnly ? <span className="mode-pill"><span className="live-dot" /> SHARED VIEW · READ ONLY</span> : <span className="save-state"><span className="save-dot" /> SAVED IN THIS BROWSER</span>}
          {readOnly ? <button className="button button-dark" onClick={() => { window.location.href = window.location.pathname; }}>Create your own <span>↗</span></button> : <button className="button button-dark" onClick={shareSheet}>Share call sheet <span>↗</span></button>}
        </div>
      </header>

      {notice && <div className="toast no-print" role="status">{notice}</div>}

      {!readOnly && <nav className="mobile-tabs no-print" aria-label="Editor and preview tabs">
        <button className={mobileTab === 'edit' ? 'active' : ''} onClick={() => setMobileTab('edit')}>01 / Build</button>
        <button className={mobileTab === 'preview' ? 'active' : ''} onClick={() => setMobileTab('preview')}>02 / Preview</button>
      </nav>}

      <section className="workspace">
        {!readOnly && <aside className={`editor-panel no-print ${mobileTab === 'preview' ? 'mobile-hidden' : ''}`}>
          <div className="panel-heading">
            <div><p className="kicker">PRODUCTION DESK / 01</p><h1>Build your<br /><em>call sheet.</em></h1></div>
            <span className="heading-index">A—01</span>
          </div>
          <p className="intro-copy">The essentials for a well-run day on set. Add the details below; your call sheet updates as you go.</p>

          <section className="form-section">
            <div className="section-label"><span>01</span><h2>SHOOT DETAILS</h2><i /></div>
            <div className="field-grid">
              <label className="field field-wide"><span>PRODUCTION / PROJECT</span><input value={sheet.production} onChange={(e) => updateField('production', e.target.value)} placeholder="e.g. The Last Monsoon" disabled={readOnly} /></label>
              <label className="field"><span>SHOOT DATE</span><input type="date" value={sheet.shootDate} onChange={(e) => updateField('shootDate', e.target.value)} disabled={readOnly} /></label>
              <label className="field"><span>GENERAL CALL</span><input type="time" value={sheet.generalCall} onChange={(e) => updateField('generalCall', e.target.value)} disabled={readOnly} /></label>
              <label className="field field-wide"><span>LOCATION</span><input value={sheet.location} onChange={(e) => updateField('location', e.target.value)} placeholder="Set address or location" disabled={readOnly} /></label>
            </div>
          </section>

          <section className="form-section">
            <div className="section-label"><span>02</span><h2>SCENES</h2><b>{sheet.scenes.length.toString().padStart(2, '0')}</b><i /></div>
            <form className="entry-form scene-form" onSubmit={addScene}>
              <div className="field-grid scene-fields">
                <label className="field"><span>SCENE NO.</span><input value={sceneDraft.sceneNumber} onChange={(e) => setSceneDraft({ ...sceneDraft, sceneNumber: e.target.value })} placeholder="12A" disabled={readOnly} /></label>
                <label className="field"><span>TIME</span><input type="time" value={sceneDraft.time} onChange={(e) => setSceneDraft({ ...sceneDraft, time: e.target.value })} disabled={readOnly} /></label>
                <label className="field field-wide"><span>SHORT DESCRIPTION</span><input value={sceneDraft.description} onChange={(e) => setSceneDraft({ ...sceneDraft, description: e.target.value })} placeholder="EXT. HOUSE — VERANDAH" disabled={readOnly} /></label>
              </div>
              <button className="add-button" type="submit" disabled={readOnly}>＋ Add scene</button>
            </form>
            {sheet.scenes.length > 0 && <ul className="editor-list">
              {[...sheet.scenes].sort((a, b) => a.time.localeCompare(b.time)).map((scene) => <li key={scene.id}>
                <span className="list-time">{formatTime(scene.time)}</span><span className="list-main"><b>SCENE {scene.sceneNumber}</b><small>{scene.description}</small></span>
                <button className="remove-button" onClick={() => removeItem('scenes', scene.id)} aria-label={`Remove scene ${scene.sceneNumber}`}>×</button>
              </li>)}
            </ul>}
          </section>

          <section className="form-section">
            <div className="section-label"><span>03</span><h2>CAST</h2><b>{sheet.cast.length.toString().padStart(2, '0')}</b><i /></div>
            <form className="entry-form" onSubmit={addCast}>
              <div className="field-grid cast-fields">
                <label className="field"><span>ACTOR NAME</span><input value={castDraft.name} onChange={(e) => setCastDraft({ ...castDraft, name: e.target.value })} placeholder="Full name" disabled={readOnly} /></label>
                <label className="field"><span>CHARACTER</span><input value={castDraft.character} onChange={(e) => setCastDraft({ ...castDraft, character: e.target.value })} placeholder="Role" disabled={readOnly} /></label>
                <label className="field field-wide"><span>CAST CALL TIME</span><input type="time" value={castDraft.callTime} onChange={(e) => setCastDraft({ ...castDraft, callTime: e.target.value })} disabled={readOnly} /></label>
              </div>
              <button className="add-button" type="submit" disabled={readOnly}>＋ Add cast member</button>
            </form>
            {sheet.cast.length > 0 && <ul className="editor-list">
              {[...sheet.cast].sort((a, b) => a.callTime.localeCompare(b.callTime)).map((person) => <li key={person.id}>
                <span className="list-time">{formatTime(person.callTime)}</span><span className="list-main"><b>{person.name}</b><small>{person.character}</small></span>
                <button className="remove-button" onClick={() => removeItem('cast', person.id)} aria-label={`Remove ${person.name}`}>×</button>
              </li>)}
            </ul>}
          </section>

          <div className="editor-footer">
            <button className="text-button" onClick={loadSample}>Load demo data</button>
            <button className="text-button muted" onClick={clearSheet}>Clear all</button>
          </div>
          <p className="privacy-note">No account. No server. Your draft stays in this browser until you share its link.</p>
        </aside>}

        <section className={`preview-panel ${!readOnly && mobileTab === 'edit' ? 'mobile-hidden' : ''}`}>
          <div className="preview-toolbar no-print">
            <div><p className="kicker">LIVE OUTPUT / 02</p><span>CALL SHEET PREVIEW</span></div>
            <div className="preview-actions">
              {!readOnly && <button className="button button-outline" onClick={shareSheet}>Copy link <span>↗</span></button>}
              <button className="button button-orange" onClick={() => window.print()}>Print / PDF <span>↗</span></button>
            </div>
          </div>

          <article className="call-sheet" aria-label="Call sheet">
            <div className="sheet-topline"><span>PRODUCTION NOTICE <b>●</b> UNIT CALL</span><span>CALLTIME / {sheet.shootDate ? formatDate(sheet.shootDate).slice(0, 3) : 'TBA'}</span></div>
            <div className="sheet-masthead">
              <div><p className="sheet-eyebrow">OFFICIAL DAILY CALL SHEET</p><h2>{sheet.production.trim() || 'UNTITLED'}</h2></div>
              <div className="day-stamp"><span>SHOOT</span><strong>DAY<br />01</strong></div>
            </div>
            <div className="sheet-meta">
              <div><span>DATE</span><strong>{formatDate(sheet.shootDate)}</strong></div>
              <div><span>GENERAL CALL</span><strong className="call-highlight">{formatTime(sheet.generalCall)}</strong></div>
              <div><span>SET / LOCATION</span><strong>{sheet.location.trim() || 'LOCATION TO BE CONFIRMED'}</strong></div>
            </div>

            <div className="sheet-section-head"><div><span>01</span><h3>RUN OF DAY</h3></div><small>ALL TIMES LOCAL</small></div>
            {schedule.length ? <ol className="run-list">
              {schedule.map((item, index) => <li key={`${item.kind}-${item.id || index}`} className={item.kind === 'scene' ? 'run-scene' : 'run-cast'}>
                <time>{formatTime(item.kind === 'scene' ? item.time : item.callTime)}</time>
                <span className="run-marker">{item.kind === 'scene' ? 'S' : 'C'}</span>
                <div className="run-copy">
                  <span className="run-kind">{item.kind === 'scene' ? `SCENE ${item.sceneNumber}` : 'CAST CALL'}</span>
                  <strong>{item.kind === 'scene' ? item.description : item.name}</strong>
                  <small>{item.kind === 'scene' ? 'Scheduled scene' : item.character}</small>
                </div>
              </li>)}
            </ol> : <div className="empty-schedule"><span>THE DAY IS YOURS TO PLAN</span><p>Add a scene or cast member to start building the run of day.</p></div>}

            <div className="sheet-bottom-grid">
              <section>
                <div className="sheet-section-head compact"><div><span>02</span><h3>CAST LIST</h3></div><small>{sheet.cast.length.toString().padStart(2, '0')} PEOPLE</small></div>
                {sheet.cast.length ? <ul className="cast-roster">{[...sheet.cast].sort((a, b) => a.callTime.localeCompare(b.callTime)).map((person) => <li key={person.id}><div><strong>{person.name}</strong><span>{person.character}</span></div><time>{formatTime(person.callTime)}</time></li>)}</ul> : <p className="empty-note">No cast added yet.</p>}
              </section>
              <section className="set-note">
                <div className="sheet-section-head compact"><div><span>03</span><h3>ON THE DAY</h3></div></div>
                <p>Please arrive ready at your listed call time. Check in with the production team on arrival.</p>
                <div className="sheet-warning"><b>!</b><span>Times may change. Follow the latest instructions from production.</span></div>
              </section>
            </div>
            <footer className="sheet-footer"><span>CALLTIME <i>/</i> PRODUCTION COPY</span><span>PLEASE KEEP THIS SHEET AVAILABLE ON SET</span><span>END / 01</span></footer>
          </article>
          <p className="preview-caption no-print">A clear plan keeps the whole unit moving. <span>Designed for the set, not the spreadsheet.</span></p>
        </section>
      </section>
      <footer className="app-footer no-print"><span>CALLTIME STUDIO <i>·</i> A SMALL TOOL FOR THE BIG DAY</span><span>MADE FOR PRODUCTION TEAMS</span></footer>
    </main>
  );
}

export default App;
