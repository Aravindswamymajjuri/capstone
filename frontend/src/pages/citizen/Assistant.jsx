import { useState, useRef, useEffect } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import Seal from '../../components/Seal.jsx';
import { Card, Button, Input, PageHeader } from '../../components/ui.jsx';

const SUGGESTIONS = [
  'What schemes am I eligible for?',
  'What documents do I need for the housing grant?',
  'How do I apply for a scheme?',
];

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);

  const send = async (text) => {
    const q = text ?? input;
    if (!q.trim() || busy) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setBusy(true);
    try {
      const { data } = await api.post('/citizen/ai/ask', { message: q });
      setMessages((m) => [...m, { role: 'ai', text: data.answer }]);
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: 'Sorry, something went wrong. Please try again.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <PageHeader eyebrow="Help" title="AI Assistant" subtitle="Ask about your eligibility, required documents, or how to apply." />

      <Card className="flex h-[70vh] flex-col p-0">
        {/* conversation */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center text-gray-400">
              <Seal size={64} className="mb-3 text-brand-200" />
              <p className="text-sm">Ask me anything about Panchayat schemes and services.</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`}>
              {m.role === 'ai' && <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700"><Icon name="sparkles" size={15} /></span>}
              <span className={`max-w-[78%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm ${m.role === 'user' ? 'rounded-br-sm bg-brand-700 text-white' : 'rounded-bl-sm bg-paper text-ink'}`}>{m.text}</span>
            </div>
          ))}
          {busy && (
            <div className="flex gap-2.5">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700"><Icon name="sparkles" size={15} /></span>
              <span className="rounded-2xl rounded-bl-sm bg-paper px-3.5 py-2 text-sm text-gray-400">Thinking…</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* suggestions + composer */}
        <div className="border-t border-line p-4">
          {messages.length === 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700 hover:bg-brand-100" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
            <Input placeholder="Ask about eligibility, documents…" value={input} onChange={(e) => setInput(e.target.value)} />
            <Button type="submit" disabled={busy}><Icon name="arrow" size={16} /></Button>
          </form>
        </div>
      </Card>
    </Layout>
  );
}
