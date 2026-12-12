import {useEffect, useRef, useState} from 'react';
import {requestNicoleAnswer} from '@/lib/nicole/client.mjs';

const emptyMessages = [];

export default function useNicolePanel({userId, loading, page}) {
  const [thread, setThread] = useState(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reveal, setReveal] = useState(null);
  const [excludedPath, setExcludedPath] = useState(null);
  const active = useRef(null);
  const visibleThread = thread && (loading || thread.owner === userId) ? thread : null;
  const messages = visibleThread?.messages || emptyMessages;
  const includePage = Boolean(page && page.path !== excludedPath);

  function setIncludePage(include) {
    setExcludedPath(include ? null : page?.path);
  }

  function cancel() {
    active.current?.abort();
    active.current = null;
    setBusy(false);
  }

  function newChat() {
    cancel();
    setThread(null);
    setDraft('');
    setError('');
    setReveal(null);
    setExcludedPath(null);
  }

  useEffect(() => {
    if (!loading && thread && thread.owner !== userId) newChat();
  }, [loading, thread?.owner, userId]);

  useEffect(() => () => active.current?.abort(), []);

  async function send(question, {usePage = includePage} = {}) {
    question = question.trim();
    if (!question || !userId || active.current) return;
    if (messages.length > 98) {
      setError('Start a new chat to continue.');
      return;
    }

    const id = visibleThread?.id || crypto.randomUUID();
    const pending = [...messages, {role:'user', content:question}];
    const controller = new AbortController();
    active.current = controller;
    setThread({id, owner:userId, messages:pending});
    setDraft('');
    setError('');
    setReveal(null);
    setBusy(true);
    try {
      const answer = await requestNicoleAnswer({
        userId, question, messages, contextPath:usePage ? page?.path : null, signal:controller.signal,
      });
      if (active.current !== controller) return;
      const content = answer.destination ? answer.text.replace(/^Opening /, 'You can open ') : answer.text;
      setThread({id, owner:userId, messages:[...pending, {role:'assistant', content}]});
      setReveal({id, index:pending.length});
      if (answer.truncated) setError('This response reached its length limit. Ask Nicole to continue for more detail.');
    } catch (failure) {
      if (active.current !== controller) return;
      setThread(visibleThread);
      setDraft(question);
      setError(failure.message);
    } finally {
      if (active.current === controller) {
        active.current = null;
        setBusy(false);
      }
    }
  }

  function stop() {
    cancel();
    setError('Response stopped. You can send another question.');
  }

  return {current:visibleThread, messages, draft, setDraft, busy, error, setError, reveal,
    page, includePage, setIncludePage, send, stop, newChat};
}
