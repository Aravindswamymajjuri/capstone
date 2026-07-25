import { useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button } from '../../components/ui.jsx';

const SUGGESTIONS = [
  'What schemes am I eligible for?',
  'What documents do I need for the housing grant?',
  'How do I apply for a scheme?',
];

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (text) => {
    const q = text ?? input;
    if (!q.trim()) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setBusy(true);
    try {
      const { data } = await api.post('/citizen/ai/ask', { message: q });
      setMessages((m) => [...m, { role: 'ai', text: data.answer }]);
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: 'Sorry, something went wrong.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <PageHeader title="AI Assistant" />
      <Card className="mb-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700 hover:bg-brand-100" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
        <div className="mb-3 max-h-96 space-y-2 overflow-y-auto">
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
              <span className={`inline-block max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${m.role === 'user' ? 'bg-brand-600 text-white' : 'bg-gray-100'}`}>{m.text}</span>
            </div>
          ))}
          {busy && <div className="text-sm text-gray-400">Thinking…</div>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <input className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm" placeholder="Ask about eligibility, documents…" value={input} onChange={(e) => setInput(e.target.value)} />
          <Button type="submit" disabled={busy}>Send</Button>
        </form>
      </Card>
    </Layout>
  );
}
