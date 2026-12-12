import {conversationContext} from './library.mjs';

export async function requestNicoleAnswer({userId, question, messages, contextPath, signal}) {
  const response = await fetch('/api/nicole', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    signal,
    body: JSON.stringify({userId, question, messages: conversationContext(messages), contextPath}),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error || 'Nicole couldn’t respond. Please try again.');
  return answer;
}
