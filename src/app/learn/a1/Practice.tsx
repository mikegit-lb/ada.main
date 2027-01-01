'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Volume2 } from 'lucide-react';
import { workshops, type Workshop } from '@/content/courses/luna-a1-a2/workshops';
import { useStudentPreferences } from '@/components/student/StudentPreferencesContext';
import { courseStorageKey, DEFAULT_COURSE_ID } from '@/lib/course-navigation';

const guidance = [
  'Kelimeleri dinle ve tekrar et. Türkçe anlamı için karta dokun, sonra kendini dene.',
  'Kuralı oku. Boşluğa uygun sözcüğü seç ve cümleyi sesli söyle.',
  'Metni dinle veya oku. Sorunun cevabını gösteren cümleyi bul.',
  'Soruyu dinle ve kendi cevabını sesli söyle. Bir arkadaşınla rolleri değiştir.',
  'Örneğe bak, sonra kendi metnini yaz. Gerçek ad, adres veya telefon numarası kullanma.',
];
const skills = ['Words', 'Grammar', 'Reading', 'Speaking', 'Writing'];
const button = 'rounded-xl border border-teal-700 px-4 py-3 font-bold text-teal-900 hover:bg-teal-50';
const primary = 'rounded-xl bg-teal-800 px-5 py-3 font-bold text-white hover:bg-teal-900';
const panel = 'space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';

function Listen({ value }: { value: string }) {
  const { speak } = useStudentPreferences();
  return <button type="button" aria-label={'Listen to ' + value} className="inline-flex items-center gap-2 rounded-xl bg-sky-100 p-3 font-bold text-sky-950" onClick={() => void speak(value)}><Volume2 size={18}/> Listen</button>;
}

function Check({ question, hint, seed, pass }: { question: Workshop['grammar']; hint: string; seed: number; pass: () => void }) {
  const [choice, choose] = useState('');
  const [prompt, answer, other] = question;
  const options = seed % 2 ? [other, answer] : [answer, other];
  return <div className="space-y-3">
    <h3 className="text-xl font-bold">{prompt}</h3>
    <div className="flex flex-wrap gap-3">{options.map(option =>
      <button key={option} className={choice === option ? primary : button} onClick={() => {
        choose(option);
        if (option === answer) pass();
      }}>{option}</button>)}</div>
    <p role="status">{choice && (choice === answer ? 'Well done! ' + prompt.replace('___', answer) + (prompt.includes('___') ? '' : ' ' + answer) : hint)}</p>
  </div>;
}

type RecordBook = { draft: string; done: number[]; revision?: number; synced?: boolean };
const blank: RecordBook = { draft: '', done: [] };

export default function Practice({ studentId, initialUnit=0, initialStep=0 }: { studentId?: string; initialUnit?: number; initialStep?: number }) {
  const [unit, select] = useState(workshops[initialUnit] ? initialUnit : 0);
  const [step, go] = useState(skills[initialStep] ? initialStep : 0);
  const [book, update] = useState<Record<string, RecordBook>>({});
  const [storage, setStorage] = useState('Opening notebook…');
  const [cloud, setCloud] = useState<Record<string, RecordBook>>({});
  const [busy, setBusy] = useState(false);
  const [notice, notify] = useState('');
  const key = courseStorageKey('a1-workshops-v1', DEFAULT_COURSE_ID, studentId);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw Error();
      for (const lesson of workshops) {
        const entry = saved[lesson.id];
        if (entry && (typeof entry.draft !== 'string' || !Array.isArray(entry.done))) throw Error();
      }
      update(saved);
      setStorage(studentId ? 'Edits stay here until you save to your account.' : 'Saved on this device only');
    } catch { update({}); setStorage('Storage unavailable. Copy your work before leaving.'); }
  }, [key]);
  useEffect(() => {
    if (!studentId) return;
    const controller = new AbortController();
    fetch('/api/notebook', { headers: { 'X-Luna-Student-Id': studentId }, signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw Error();
        const rows: (RecordBook & { workshop: string })[] = await res.json();
        if (!controller.signal.aborted) setCloud(Object.fromEntries(rows.map(row => [row.workshop, { ...row, synced: true }])));
      }).catch(() => { if (!controller.signal.aborted) notify('Could not load account pages. Refresh to reconnect.'); });
    return () => controller.abort();
  }, [studentId]);
  useEffect(() => {
    try { localStorage.setItem(key+':lesson',String(unit)); } catch { /* Optional bookmark */ }
  }, [key,unit]);
  const lesson = workshops[unit]!;
  const merged = { ...cloud, ...book };
  for (const [id, remote] of Object.entries(cloud)) {
    if (book[id]?.synced && (remote.revision ?? 0) > (book[id]?.revision ?? 0)) merged[id] = remote;
  }
  const page = merged[lesson.id] ?? blank;
  const remote = cloud[lesson.id];
  const conflict = remote && (remote.revision ?? 0) > (page.revision ?? 0);
  async function save() {
    if (!studentId || busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/notebook', { method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Luna-Student-Id': studentId },
        body: JSON.stringify({ workshop: lesson.id, draft: page.draft, done: page.done, revision: page.revision ?? 0 }) });
      if (res.status === 409) { notify('A newer page exists. Copy your edits and refresh to compare.'); return; }
      if (!res.ok) throw Error();
      const { revision } = await res.json();
      const saved = { ...page, revision, synced: true };
      setCloud(previous => ({ ...previous, [lesson.id]: saved }));
      change(saved);
      notify('');
    } catch { notify('Account save failed. Check your connection and try again.'); }
    finally { setBusy(false); }
  }
  function change(entry: RecordBook) {
    const next = { ...book, [lesson.id]: entry };
    update(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setStorage(studentId ? 'Device copy saved' : 'Saved on this device only');
    } catch { setStorage('Could not save. Copy your work before leaving.'); }
  }
  function pass() {
    if (!page.done.includes(step)) change({ ...page, synced: false, done: [...page.done, step] });
  }
  function open(index: number) {
    select(index);
    go(0);
  }
  const complete = page.done.includes(step);
  return <main className="mx-auto max-w-4xl space-y-5 px-4 py-7 text-slate-900">
    <div className="flex flex-wrap justify-between gap-2 text-sm"><Link className="font-bold text-teal-800 underline" href="/explore">← My course · Kursum</Link><Link href={`/learn/songs#${unit+1}`} className="font-bold text-violet-800">♫ Sing along · Birlikte söyle</Link>
            <span>{storage}</span></div>
    <p className="font-bold uppercase tracking-widest text-teal-800">A1 · Ages 8–10 · {workshops.filter(w => merged[w.id]?.done.length === 5).length} / {workshops.length} complete</p>
    <h1 className="text-3xl font-black sm:text-4xl">Unit {Math.floor(unit/5)+1} · Lesson {unit+1}</h1>
    <select aria-label="Choose a workshop" className="w-full rounded-xl border border-slate-400 bg-white p-3 text-lg font-bold" value={unit} onChange={event => open(Number(event.target.value))}>
      {workshops.map((item, index) => <option key={item.id} value={index}>{index+1}. {item.title} ({merged[item.id]?.done.length ?? 0}/5)</option>)}
    </select>
    <nav aria-label="Practice skills" className="flex flex-wrap gap-2">{skills.map((skill,i) =>
      <button key={skill} aria-pressed={i === step} className={i === step ? primary : button} onClick={() => go(i)}>{page.done.includes(i) && '✓ '}{skill}</button>)}</nav>
    {studentId && <div className="space-y-2">
      {notice && <p role="alert">{notice}</p>}
      {conflict ? <details><summary>Compare newer account copy</summary>
        <p className="whitespace-pre-wrap">{remote.draft}</p>
        <p>{remote.done.map(i => skills[i]).join(', ')}</p>
        <button className={button} onClick={() => change(remote)}>Replace device copy with account page</button>
        <button className={button} onClick={() => change({ ...page, revision: remote.revision, synced: false })}>Keep my edits for the next save</button>
      </details> : page.synced ? <span role="status">Saved to account</span> :
        <button className={primary} disabled={busy || page === blank} onClick={save}>{busy ? 'Saving…' : 'Save this workshop to my account'}</button>}
    </div>}
    <fieldset disabled={busy} className={panel + ' min-w-0'} key={lesson.id + step}>
      <h2 className="text-2xl font-black">{lesson.title} · {skills[step]}</h2>
      <p lang="tr" className="text-slate-600">{guidance[step]}</p>
      {step === 0 && <Words lesson={lesson} pass={pass}/>}
      {step === 1 && <>
        <p className="rounded-xl bg-amber-50 p-4 text-lg">{lesson.rule}</p>
        <PairCheck lesson={lesson} seed={unit} pass={pass}/>
      </>}
      {step === 2 && <>
        <p className="text-xl leading-loose">{lesson.story}</p><Listen value={lesson.story}/>
        <PairCheck lesson={lesson} reading seed={unit+1} pass={pass}/>
      </>}
      {step === 3 && <>
        <p>Listen, then answer out loud. Try it with a partner and swap roles.</p>
        <p className="rounded-2xl bg-sky-50 p-4 text-xl font-bold">{lesson.talk}</p>
        <Listen value={lesson.talk}/>
        <details><summary className="cursor-pointer font-bold text-teal-800">Show a sample answer</summary><p className="my-3 text-lg">{lesson.reply}</p><Listen value={lesson.reply}/></details>
        <div className="space-y-2 rounded-xl bg-violet-50 p-4">
          <h3 className="font-bold">Role play · Canlandırma</h3>
          <p>{lesson.role}</p><Listen value={lesson.role}/>
          <p lang="tr">Bir arkadaşınla canlandır. Sonra rolleri değiştir ve bir ayrıntıyı değiştir.</p>
        </div>
        <button className={button} onClick={pass}>I said my own answer</button>
      </>}
      {step === 4 && <>
        <label className="block text-xl font-bold" htmlFor="draft">{lesson.task}</label>
        <details className="rounded-xl bg-indigo-50 p-4">
          <summary className="cursor-pointer font-bold">Extra writing challenge · Ek yazma görevi</summary>
          <p className="my-3">{lesson.write}</p><Listen value={lesson.write}/>
          <p lang="tr">Yanıtını aynı kutuda yeni bir satıra yaz. Aşağıdaki kelimelerden ikisini kullan.</p>
          <p className="font-bold">{lesson.words.slice(0,5).map(w=>w[0]).join(' · ')}</p>
        </details>
        <p>Use pretend names. Leave out addresses and phone numbers.</p>
        <details><summary className="cursor-pointer font-bold text-teal-800">See an example</summary><p className="my-3">{lesson.model}</p><Listen value={lesson.model}/></details>
        <textarea id="draft" className="w-full rounded-xl border border-slate-400 p-4 text-lg leading-9" rows={5} maxLength={800} value={page.draft} onChange={event => change({ ...page, synced: false, draft: event.target.value, done: page.done.filter(i => i !== 4) })}/>
        <p role="status">{page.draft.trim().split(/\s+/).filter(Boolean).length} words · {storage}</p>
        <p>Read your work aloud. Did you answer every part? Check capital letters, spaces and end marks.</p>
        {page.draft.trim() && <Listen value={page.draft}/>}
        <button className={button + ' disabled:opacity-50'} disabled={!/[a-z]/i.test(page.draft)} onClick={pass}>I checked my writing</button>
      </>}
      {complete && <p className="font-bold text-teal-800" role="status">{page.done.length === 5 ? 'All five skills finished!' : '✓ Practice finished'}</p>}
    </fieldset>
    <div className="flex flex-wrap justify-between gap-3">
      <button className={button} onClick={() => step ? go(step-1) : open(Math.max(0,unit-1))} disabled={!step && !unit}>Back</button>
      {step < 4 ? <button className={primary} onClick={() => go(step+1)}>Next · {skills[step+1]} →</button> :
        unit < workshops.length-1 ? <button className={primary} onClick={() => open(unit+1)}>Next lesson →</button> : <Link href="/explore" className={primary}>My course</Link>}
    </div>
  </main>;
}

function Words({ lesson, pass }: { lesson: Workshop; pass: () => void }) {
  const [index, setIndex] = useState(0);
  const [show, reveal] = useState(false);
  const word = lesson.words[index];
  return <>
    <p>Listen and repeat. Tap a word to see its Turkish meaning. Then try the challenge.</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{lesson.words.map(([en,tr]) =>
      <details key={en} className="rounded-xl bg-teal-50 p-3"><summary className="cursor-pointer text-lg font-bold">{en}</summary><p className="my-2">{tr}</p><Listen value={en}/></details>)}</div>
    <details className="rounded-xl border border-teal-200 p-4">
      <summary className="cursor-pointer font-bold text-teal-900">Spelling challenge · Yazım alıştırması</summary>
      <Spell lesson={lesson}/>
    </details>
    {!show ? <button className={primary} onClick={() => reveal(true)}>Start word challenge</button> : word ?
      <Check key={index} question={['Find the English word for “'+word[1]+'”',word[0],lesson.words[(index+3)%lesson.words.length]![0]]} seed={index+lesson.title.length} hint="Look at the word cards above and try again." pass={() => {
        if (index+1 === lesson.words.length) pass();
        setIndex(index+1);
      }}/> : <button className={button} onClick={() => setIndex(0)}>Try the words again</button>}
  </>;
}

function PairCheck({lesson,reading=false,seed,pass}:{lesson:Workshop;reading?:boolean;seed:number;pass:()=>void}) {
  const [round,next]=useState(0);
  const questions=reading ? [lesson.reading,lesson.fact] : [lesson.grammar,lesson.extra];
  const hint=reading?'Try again. Look for a clue in the story.':'Try again. '+lesson.rule;
  const sentence=lesson.extra[0].replace('___',lesson.extra[1]);
  return <>
    <p className="font-bold text-teal-800">{round === 2 ? '✓ 2 / 2' : 'Question '+(round+1)+' / 2'}
      {reading && round===1 && ' · True or false? · Doğru mu yanlış mı?'}</p>
    {round<2 ? <>
      {round===1 && <p role="status">Well done! {questions[0]![0].includes('___')?questions[0]![0].replace('___',questions[0]![1]):questions[0]![1]}</p>}
      <Check key={round} question={questions[round]!} seed={seed+round} hint={hint} pass={()=>{
        if(round===1) pass();
        next(round+1);
      }}/>
    </> : <>
      <p role="status" className="rounded-xl bg-emerald-50 p-4">Well done! {reading ? lesson.fact[1]+ ' · '+lesson.fact[0] : sentence}</p>
      <button className={button} onClick={()=>next(0)}>Try again · Tekrarla</button>
    </>}
    {reading ? <details className="rounded-xl bg-sky-50 p-4">
      <summary className="cursor-pointer font-bold">Story detective · Öykü dedektifi</summary>
      <p className="my-3">Find the sentence that helps you answer the first question. Read it aloud. Then tell the story in two sentences.</p>
      <p lang="tr">İlk sorunun yanıtına ipucu veren cümleyi bul ve sesli oku. Öyküyü iki cümleyle anlat.</p>
    </details> : round===2 && <BuildSentence sentence={sentence}/>}
  </>;
}

function BuildSentence({sentence}:{sentence:string}) {
  const tokens=sentence.split(' ');
  const [chosen,setChosen]=useState<number[]>([]);
  const [wrong,mark]=useState(false);
  const done=chosen.length===tokens.length;
  return <div className="space-y-3 rounded-xl bg-indigo-50 p-4">
    <h3 className="font-bold">Build the sentence · Cümleyi kur</h3>
    <p className="rounded-lg bg-white p-3 text-lg">{chosen.map(i=>tokens[i]).join(' ') || '…'}</p>
    <div className="flex flex-wrap gap-2">{tokens.map((_,j)=>{
      const i=(j+Math.ceil(tokens.length/2))%tokens.length;
      return <button key={i} disabled={chosen.includes(i)} className={button+' bg-white disabled:opacity-30'} onClick={()=>{
        const match=tokens[i]===tokens[chosen.length];
        mark(!match);
        if(match)setChosen([...chosen,i]);
      }}>{tokens[i]}</button>;
    })}</div>
    <p role="status">{wrong?'Try a different word · Başka bir kelime dene':done?'✓ '+sentence:''}</p>
    {done && <Listen value={sentence}/>}
  </div>;
}

function Spell({lesson}:{lesson:Workshop}) {
  const [index,setIndex]=useState(0);
  const [value,setValue]=useState('');
  const [checked,check]=useState(false);
  const item=lesson.words[index];
  if(!item)return <button className={button} onClick={()=>setIndex(0)}>✓ Spell again · Tekrar yaz</button>;
  const [word,tr]=item;
  const match=value.trim().toLowerCase()===word.toLowerCase();
  return <div className="mt-3 space-y-3">
    <p>Listen and type the word · Dinle ve yaz ({index+1}/{lesson.words.length})</p>
    <Listen value={word}/>
    <label className="block font-bold">{tr}
      <input className="mt-2 block w-full rounded-xl border p-3" value={value} autoComplete="off" spellCheck={false}
        onChange={e=>{setValue(e.target.value);check(false);}}/>
    </label>
    {checked&&<p role="status">{match?'✓ '+word:'Try again · İlk harf: '+word[0]}</p>}
    {checked&&match?<button className={primary} onClick={()=>{setIndex(index+1);setValue('');check(false);}}>Next word →</button>:
      <button className={button} disabled={!value.trim()} onClick={()=>check(true)}>Check · Kontrol et</button>}
  </div>;
}
