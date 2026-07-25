import { useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Textarea, PageHeader, SectionTitle } from '../../components/ui.jsx';

export default function AITools() {
  const [assistMsg, setAssistMsg] = useState('Draft a letter approving a housing grant application.');
  const [assistOut, setAssistOut] = useState('');
  const [queryMsg, setQueryMsg] = useState('How many members have income below 100000?');
  const [queryOut, setQueryOut] = useState(null);
  const [busy, setBusy] = useState('');

  const runAssist = async () => {
    setBusy('assist');
    try { setAssistOut((await api.post('/admin/ai/assist', { message: assistMsg })).data.answer); }
    finally { setBusy(''); }
  };
  const runQuery = async () => {
    setBusy('query');
    try { setQueryOut((await api.post('/admin/ai/query', { prompt: queryMsg })).data); }
    catch (e) { setQueryOut({ error: e.response?.data?.error?.message || 'Failed' }); }
    finally { setBusy(''); }
  };

  return (
    <Layout>
      <PageHeader eyebrow="Assisted admin" title="AI Tools" subtitle="Draft official correspondence and run natural-language reports — grounded in real data." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col">
          <div className="mb-1 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-100 text-brand-700"><Icon name="file" size={16} /></span>
            <SectionTitle>Draft &amp; summarise</SectionTitle>
          </div>
          <p className="mb-3 text-sm text-gray-500">Letters, member summaries, meeting notes.</p>
          <Textarea rows={3} value={assistMsg} onChange={(e) => setAssistMsg(e.target.value)} />
          <Button className="mt-3 self-start" onClick={runAssist} disabled={busy === 'assist'}>
            <Icon name="sparkles" size={16} /> {busy === 'assist' ? 'Generating…' : 'Generate'}
          </Button>
          {assistOut && <div className="mt-4 whitespace-pre-wrap rounded-lg border border-line bg-paper p-4 text-sm text-ink">{assistOut}</div>}
        </Card>

        <Card className="flex flex-col">
          <div className="mb-1 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-100 text-accent-700"><Icon name="chart" size={16} /></span>
            <SectionTitle>Natural-language report</SectionTitle>
          </div>
          <p className="mb-3 text-sm text-gray-500">Generates a <b>read-only</b> aggregation, validated before it runs.</p>
          <Textarea rows={3} value={queryMsg} onChange={(e) => setQueryMsg(e.target.value)} />
          <Button className="mt-3 self-start" onClick={runQuery} disabled={busy === 'query'}>
            <Icon name="search" size={16} /> {busy === 'query' ? 'Running…' : 'Run report'}
          </Button>
          {queryOut && (
            queryOut.error
              ? <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{queryOut.error}</p>
              : <div className="mt-4 space-y-2">
                  <div className="rounded-lg bg-brand-900 p-3 font-mono text-xs text-brand-100">
                    <div className="mb-1 text-brand-400">// {queryOut.collection}</div>
                    <pre className="overflow-x-auto">{JSON.stringify(queryOut.pipeline, null, 2)}</pre>
                  </div>
                  <div className="max-h-56 overflow-auto rounded-lg border border-line bg-paper p-3 text-xs">
                    <pre>{JSON.stringify(queryOut.result, null, 2)}</pre>
                  </div>
                </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
