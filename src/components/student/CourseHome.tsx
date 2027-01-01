'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronRight, BookOpen, Headphones, Shapes, Star } from 'lucide-react';
import { LunaMascot } from '@/components/luna/LunaMascot';
import { workshops } from '@/content/courses/luna-a1-a2/workshops';
import { courseStorageKey, DEFAULT_COURSE_ID } from '@/lib/course-navigation';
import type { DailyQuestTask } from '@/lib/gamification';
import s from './course-home.module.css';

const units = [
  ['Getting started','İlk adımlar'], ['My family & home','Ailem ve evim'],
  ['Everyday life','Günlük hayat'], ['Time & play','Zaman ve oyun'],
  ['Out and about','Şehirde'], ['Adventures','Maceralar'],
  ['Around the world','Dünyayı keşfet'], ['At school & beyond','Okul ve çevrem'],
  ['Discover & share','Keşfet ve paylaş'], ['Our community','Çevremiz'],
  ['Healthy habits','Sağlıklı alışkanlıklar'], ['Trips & visits','Geziler ve ziyaretler'],
  ['Nature explorers','Doğa kâşifleri'], ['People & places','İnsanlar ve yerler'],
] as const;
const skills = ['Words','Grammar','Reading','Speaking','Writing'];
const practice = [
  ['Words','Kelimeler','/learn/vocab'],['Grammar','Dil bilgisi','/learn/grammar'],
  ['Reading','Okuma','/learn/reading'],['Speaking','Konuşma','/learn/speaking'],
  ['Songs','Şarkılar','/learn/songs'],['Storybooks','Hikâye kitapları','/learn/books']
];
const extras = [
  ['Games','Oyunlar','/learn/games'],['Brain break','Kısa mola','/learn/break'],
  ['Stickers','Çıkartmalar','/learn/stickers'],['Shop','Mağaza','/learn/shop'],
  ['Certificates','Sertifikalar','/learn/certificates'],['Daily quests & rewards','Günlük görevler ve ödüller','/activities']
];
type Entry = {done:number[]; revision?:number; synced?:boolean};
type Book = Record<string,Entry>;
type Props = {studentId?: string; name?: string; tab?: string; tasks?: DailyQuestTask[]};

export function CourseHome({studentId,name,tab,tasks}:Props) {
  const [book,setBook] = useState<Book>({});
  const [selected,choose] = useState<number>();
  const [status,setStatus] = useState('Loading…');
  const [last,setLast] = useState<number>();
  useEffect(()=>{
    const controller = new AbortController();
    const key = courseStorageKey('a1-workshops-v1',DEFAULT_COURSE_ID,studentId);
    let local:Book = {};
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      for (const {id} of workshops) if (Array.isArray(saved?.[id]?.done)) local[id]=saved[id];
      const recent=Number(localStorage.getItem(key+':lesson') ?? -1);
      if (workshops[recent]) setLast(recent);
    } catch { /* Keep account progress available when browser storage is disabled. */ }
    setBook(local);
    if (!studentId) {setStatus('');return;}
    fetch('/api/notebook',{headers:{'X-Luna-Student-Id':studentId},signal:controller.signal})
      .then(async res=>{
        if (!res.ok) throw Error();
        const rows:(Entry & {workshop:string})[]=await res.json();
        const merged={...local};
        for(const row of rows){
          const entry=local[row.workshop];
          if (!entry || (entry.synced && (row.revision??0)>(entry.revision??0))) merged[row.workshop]=row;
        }
        if(!controller.signal.aborted){setBook(merged);setStatus('');}
      }).catch(()=>{if(!controller.signal.aborted)setStatus('Showing device progress · Cihazdaki ilerleme');});
    return ()=>controller.abort();
  },[studentId]);
  const done=workshops.map(w=>book[w.id]?.done ?? []);
  const count=done.filter(d=>d.length===5).length;
  const next=done.findIndex(d=>d.length<5);
  const current=last!==undefined && done[last]!.length<5 ? last : Math.max(next,0);
  const group=selected??Math.floor(current/5);
  const skill=(i:number)=>Math.max(0,skills.findIndex((_,k)=>!done[i]!.includes(k)));
  const href=(i:number)=>'/learn/a1?lesson='+(i+1)+'&skill='+(skill(i)+1);
  const library=tab==='practice'?practice:tab==='extras'?extras:null;
  const assignments=tasks?.filter(t=>t.source==='focus_assignment');
  return <div className={s.page}>
    <header><div className={s.bar}>
      <Link className={s.brand} href={studentId?'/explore':'/'}><LunaMascot size={42}/>Luna’s English</Link>
      <nav aria-label="Student">
        <Link aria-current={!library?'page':undefined} href="/explore"><BookOpen/>Course</Link>
        <Link aria-current={tab==='practice'?'page':undefined} href="/explore?tab=practice"><Headphones/>Practice</Link>
        <Link aria-current={tab==='extras'?'page':undefined} href="/explore?tab=extras"><Shapes/>Extras</Link>
      </nav>
      <Link className={s.account} href={studentId?'/courses':'/play-login'}>{name || 'Sign in · Giriş'} <ChevronRight/></Link>
    </div></header>
    <main>
      {library ? <>
        <h1>{library===practice?'Practice · Alıştırmalar':'Extras · Ek etkinlikler'}</h1>
        <div className={s.library}>{library.map(([en,tr,url])=><Link key={url} href={url!}>
          <span>{en}<small lang="tr">{tr}</small></span><ArrowRight/>
        </Link>)}</div>
      </> : <>
        <div className={s.heading}><h1>My English course</h1><Link href="/courses">My courses · Kurslarım</Link></div>
        <section className={s.hero}>
          <div>
            <strong>A1 ENGLISH　/　UNIT {Math.floor(current/5)+1}　/　LESSON {current+1}</strong>
            <h2>{workshops[current]!.title}</h2>
            <p>{skills[skill(current)]} · {done[current]!.length} of 5 activities complete</p>
            <Link className={s.cta} href={href(current)}>{next<0?'Review · Tekrar et':last!==undefined||done.some(d=>d.length)?'Continue · Devam et':'Start lesson · Başla'} <ArrowRight/></Link>
          </div>
          <div className={s.art}><Star/><LunaMascot mood="cheering" size={180}/><Star/></div>
        </section>
        <div className={s.progress}><strong>{count} / {workshops.length} lessons</strong><progress max={workshops.length} value={count} aria-label="Completed lessons"/><span>{Math.round(count*100/workshops.length)}%</span></div>
        {status && <p role="status">{status}</p>}
        {!!assignments?.length && <section className={s.assign}><strong>From your teacher · Ödevlerin</strong>{assignments.map(t=><Link key={t.slot} href={t.href}>{t.titleEn} →</Link>)}</section>}
        <div className={s.grid}>
          <aside><h2>Units <small>Üniteler</small></h2>
            <select aria-label="Choose a unit" value={group} onChange={e=>choose(Number(e.target.value))}>
              {units.map(([title],i)=><option key={title} value={i}>{i+1}. {title}</option>)}
            </select>
            {units.map(([title],i)=><button key={title} aria-pressed={group===i} onClick={()=>choose(i)}>
              <b>{i+1}</b>{title}{done.slice(i*5,i*5+5).every(d=>d.length===5)&&<Check/>}
            </button>)}
          </aside>
          <section><h2>{units[group]![0]} <small lang="tr">{units[group]![1]}</small></h2>
            <div className={s.rows}>{workshops.slice(group*5,group*5+5).map((lesson,k)=>{
              const i=group*5+k;
              const finished=done[i]!.length===5;
              return <Link key={lesson.id} href={href(i)} aria-current={i===current&&next>=0?'step':undefined}>
                <b>{finished?<Check/>:String(i+1).padStart(2,'0')}</b>
                <span>{lesson.title}<small>{finished?'Complete · Tamamlandı':done[i]!.length?skills[skill(i)]+' next':lesson.words.slice(0,3).map(pair=>pair[0]).join(' · ')}</small></span>
                <small>{done[i]!.length}/5</small><ChevronRight/>
              </Link>;
            })}</div>
            {group<units.length-1&&<button className={s.next} onClick={()=>choose(group+1)}>Next unit · Sonraki ünite <ArrowRight/></button>}
          </section>
        </div>
      </>}
    </main>
  </div>;
}
