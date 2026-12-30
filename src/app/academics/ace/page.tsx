'use client';

import { useRef, useState, type FormEvent } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { AuthLockNotice } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/page-header';
import type { Question, Result } from '@/app/api/academics/ace/study';
import pixel from '@/components/site/PixelControls.module.css';
import { QuestIcon } from '@/components/site/QuestIcon';
import s from './ace.module.css';

function Quiz({ questions }: { questions: Question[] }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [graded, setGraded] = useState<number[]>();
  function grade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answers = new FormData(event.currentTarget);
    heading.current?.focus();
    setGraded(questions.map((_, i) => Number(answers.get(String(i)))));
  }

  return (
    <form onSubmit={grade} className={`${pixel.panel} ${s.panel}`}>
      <h2 ref={heading} tabIndex={-1} aria-live="polite" className={s.label}>
        <QuestIcon href="/academics/tutorials" />
        {graded ? `Score · ${questions.filter((q, i) => q.correct === graded[i]).length} / ${questions.length}` : 'Mock exam'}
      </h2>
      {questions.map((q, i) => (
        <fieldset key={i} disabled={!!graded}>
          <legend className="font-bold">{i + 1}. {q.question}</legend>
          {q.choices.map((choice, j) => (
            <label key={j} className={s.choice} data-correct={graded && j === q.correct}>
              <input type="radio" name={String(i)} value={j} required />
              {choice}
            </label>
          ))}
          {graded && <p className={s.feedback} data-correct={graded[i] === q.correct}>
            <strong>{graded[i] === q.correct ? 'Correct' : 'Incorrect'} · {q.choices[q.correct]}</strong>
            <br />{q.explanation}
          </p>}
        </fieldset>
      ))}
      {graded
        ? <button className={pixel.secondary} type="reset" onClick={() => { setGraded(undefined); heading.current?.focus(); }}>Retry quiz</button>
        : <button className={pixel.primary}>Grade my answers</button>}
    </form>
  );
}

function Study() {
  const [mode, setMode] = useState('ask');
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = new FormData(event.currentTarget).get('prompt');
    setBusy(true);
    setResult(undefined);
    setError('');
    try {
      const response = await fetch('/api/academics/ace', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, prompt }),
      });
      const data = await response.json() as Result | { error: string };
      if (!('error' in data)) setResult(data);
      else setError(data.error || 'Ace is unavailable.');
    } catch {
      setError('Could not reach Ace. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className={`${pixel.panel} ${s.panel}`} onSubmit={submit}>
        <div role="group" aria-label="Study mode" className="flex flex-wrap gap-3">
          {['ask', 'quiz'].map(value => (
            <button className={mode === value ? pixel.primary : pixel.secondary} key={value} type="button" aria-pressed={mode === value} disabled={busy}
              onClick={() => {
                if (mode === value) return;
                setMode(value);
                setResult(undefined);
                setError('');
              }}>
              <QuestIcon href={value === 'ask' ? '/academics/mentorship' : '/academics/tutorials'} />
              {value === 'ask' ? 'Ask Ace' : 'Mock exam'}
            </button>
          ))}
        </div>
        <label htmlFor="prompt" className="font-bold">
          {mode === 'ask' ? 'What would you like to understand?' : 'Enter a topic or paste your notes'}
        </label>
        <textarea className={pixel.input} aria-describedby="usage" id="prompt" name="prompt" required maxLength={4000} rows={6} disabled={busy} />
        <p id="usage" className={s.usage}>
          Up to 4,000 characters. Cloudflare Workers AI processes your text externally.
          Leave out personal or confidential details. ACCESS saves only usage counts and a hashed account ID with the quota date.
          You get 10 attempts per UTC day, including failed generations. Check AI answers against your course materials.
        </p>
        <button className={pixel.primary} disabled={busy}>{busy ? 'Working…' : mode === 'ask' ? 'Get answer' : 'Generate 5 questions'}</button>
        {error && <p role="alert">{error}</p>}
      </form>
      <div role="status" className="sr-only">{busy ? 'Generating' : result ? 'Ready below' : ''}</div>
      {result && ('answer' in result
        ? <section className={`${pixel.panel} ${s.panel}`}><h2 className={s.label}><QuestIcon href="/academics/mentorship" />Ace</h2><p className="whitespace-pre-wrap">{result.answer}</p></section>
        : <Quiz questions={result.questions} />)}
    </>
  );
}

export default function AcePage() {
  const { data, status } = useSession();
  return (
    <main className={s.page}>
      <div className="mx-auto max-w-3xl px-5 pt-40 pb-20 md:pt-28">
        <PageHeader title="Ace" description="Ask a study question or turn your notes into a practice exam with instant feedback." />
        {status === 'loading' ? <p role="status">Checking account…</p> :
          data?.user?.email?.toLowerCase().endsWith('@dlsu.edu.ph') ? <Study key={data.user.email} /> :
          <AuthLockNotice title="Sign in to study" description="Ace is available to Lasallians."
            actionLabel="Sign in with Google" reason="@dlsu.edu.ph" code="401" onAction={() => void signIn('google')} />}
      </div>
    </main>
  );
}
