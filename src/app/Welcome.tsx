import Link from 'next/link';
import { ArrowUpRight, BookOpen, GraduationCap, Heart, Pencil, Sparkles, Star } from 'lucide-react';
import { LunaMascot } from '@/components/luna/LunaMascot';
import { workshops } from '@/content/courses/luna-a1-a2/workshops';
import s from './welcome.module.css';

const roles = [
  {name:'Parent', tr:'Veli', icon:Heart, path:'parent', description:'Create a child profile, choose courses and follow progress.', help:'Çocuğunuz için profil oluşturun, ders seçin ve gelişimini izleyin.', action:'Sign up', label:'Kayıt ol'},
  {name:'Student', tr:'Öğrenci', icon:Pencil, path:'student', description:'Use your student code and four-digit PIN. No email needed.', help:'Velinden veya öğretmeninden aldığın öğrenci kodu ve dört haneli PIN ile gir.', action:'Get started', label:'Nasıl başlarım?'},
  {name:'Teacher', tr:'Öğretmen', icon:GraduationCap, path:'teacher', description:'Assign topics and review recordings. Invite parents to track progress.', help:'Konu atayın ve ses kayıtlarına geri bildirim verin. Velileri davet edin.', action:'Teacher setup', label:'Öğretmen kurulumu'},
];

export default function Welcome({ adult }: { adult: boolean }) {
  return <div className={s.page}>
    <header className={s.header}>
      <div className={s.brand}><LunaMascot size={48}/> Luna’s English</div>
      <Link className={s.ink} href={adult ? '/dashboard' : '#start'}>{adult ? 'Dashboard · Panelim' : 'Sign in · Giriş yap'} <ArrowUpRight size={18}/></Link>
    </header>
    <main>
      <section className={s.hero}>
        <div>
          <div className={s.tag}><Sparkles size={17}/> A1–A2 ENGLISH · AGES 8–10</div>
          <h1>Little stories.<br/><em>Big voices.</em></h1>
          <p>Learn a few words, read a story and use what you learn to talk and write with Luna.</p>
          <p lang="tr">8–10 yaş için Türkçe destekli İngilizce. Luna ile yeni kelimeler öğren, hikâyeler oku, konuş ve kendi metnini yaz.</p>
          <div className={s.actions}>
            <Link className={s.ink} href={adult ? '/dashboard' : '/learn/a1'}>{adult ? 'Open dashboard · Panele git' : 'Try a lesson · Dersi dene'} <ArrowUpRight size={18}/></Link>
            <Link href="/learn/songs">♫ Sing along · Birlikte söyle</Link>
            {!adult && <Link href="/explore">All activities · Tüm etkinlikler</Link>}
          </div>
        </div>
        <div className={s.art} aria-hidden="true">
          <div className={s.sheet}><b>My first sentence</b><span>I can <u>jump</u>!</span><small lang="tr">Zıplayabilirim!</small></div>
          <Star className={s.star} size={65} fill="#ffca44" strokeWidth={1.6}/>
          <LunaMascot className={s.cat} mood="celebrating" size={228}/>
          <div className={s.stamp}>A1<br/><small>{workshops.length} topics</small></div>
        </div>
      </section>
      <section id="start" className={s.start}>
        <h2>Choose your role <span lang="tr">Rolünü seç</span></h2>
        <div className={s.grid}>{roles.map(({name,tr,icon:Icon,path,description,help,action,label}) =>
          <article key={path}>
            <h3><Icon size={27}/> {name} <span lang="tr">{tr}</span></h3>
            <p>{description}</p><p lang="tr">{help}</p>
            <Link className={s.ink} aria-label={name+' sign in · '+tr+' girişi'} href={path === 'student' ? '/play-login' : '/login'}>Sign in · Giriş yap <ArrowUpRight size={17}/></Link>
            <Link href={'/signup/'+path}>{action} · {label}</Link>
          </article>)}</div>
      </section>
      <section className={s.more}>
        <BookOpen size={34}/><h2>Inside a lesson <span lang="tr">Bir dersin içinde</span></h2>
        <p>In “The bus stop”, learn travel words, practise asking “How do you get to school?”, read a bus notice, take turns giving directions and write a travel card.</p>
        <p lang="tr">“The bus stop” dersinde ulaşım kelimelerini öğren, okula nasıl gittiğini anlat, otobüs bilgisini oku, yol tarifi çalış ve bir yolculuk kartı yaz.</p>
        <p>The A1 notebook has {workshops.length} topics. Save each workshop to your account to continue on another device. Linked adults see completion counts. Your drafts stay private.</p>
        <p lang="tr">A1 defterinde {workshops.length} konu var. Başka bir cihazda devam etmek için çalışmanı hesabına kaydet. Velin ve öğretmenin tamamladığın etkinlik sayısını görür. Yazı taslaklarını yalnızca sen görürsün.</p>
      </section>
    </main>
  </div>;
}
