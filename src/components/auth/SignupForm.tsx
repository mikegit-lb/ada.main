'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function SignupForm({ kind }: { kind: 'parent' | 'teacher' }) {
  const router = useRouter();
  const [displayName, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!displayName.trim() || !email.trim() || password.length < 8 || password.length > 128 || (kind === 'teacher' && !inviteCode.trim())) {
      setError('Enter your name, email, a password of 8–128 characters, and your invite code if required.');
      return;
    }
    setError(null); setSubmitting(true);
    try {
      const response = await fetch(`/api/auth/${kind}/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: displayName.trim(), email: email.trim(), password, ...(inviteCode.trim() ? { inviteCode: inviteCode.trim() } : {}) }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(typeof data.error === 'string' ? data.error : 'Unable to create your account.');
        return;
      }
      router.push('/dashboard'); router.refresh();
    } catch { setError('Unable to reach the server. Please try again.'); }
    finally { setSubmitting(false); }
  }

  const inputClass = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2';
  return <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-12">
    <h1 className="text-3xl font-bold text-slate-900">Create a {kind} account</h1>
    <p lang="tr" className="mt-3 text-slate-700">{kind === 'teacher' ? 'Öğretmen kaydı için adınızı, e-posta adresinizi, en az sekiz karakterli şifrenizi ve davet kodunuzu girin.' : 'Veli kaydı için adınızı, e-posta adresinizi ve en az sekiz karakterli bir şifre girin. Çocuğunuzun mevcut profiline bağlanmak için öğretmeninizin davet kodunu girin.'}</p>
    <p className="mt-2 text-slate-600">{kind === 'teacher' ? 'Use your reserved email and private teacher setup code.' : 'Use your teacher’s code to see your child’s progress, or leave it blank to create a new profile.'}</p>
    <form className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6" onSubmit={submit} noValidate>
      <label className="block font-semibold">Name<input className={inputClass} value={displayName} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={100} required /></label>
      <label className="block font-semibold">Email<input className={inputClass} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></label>
      <label className="block font-semibold">Password<input className={inputClass} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required /></label>
      <label className="block font-semibold">{kind === 'teacher' ? 'Teacher invite / setup code · Kurulum kodu' : 'Parent invite code (optional) · Veli davet kodu (isteğe bağlı)'}<input type={kind === 'teacher' ? 'password' : 'text'} autoComplete="off"  className={inputClass} value={inviteCode} onChange={e => setInviteCode(e.target.value)} required={kind === 'teacher'} /></label>
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-800">{error}</p>}
      <button disabled={submitting} className="w-full rounded-xl bg-indigo-700 px-4 py-3 font-bold text-white disabled:opacity-50">{submitting ? 'Creating account…' : 'Create account'}</button>
    </form>
    <Link className="mt-5 text-indigo-700 underline" href="/signup">Back to signup choices</Link>
  </main>;
}
