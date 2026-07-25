import { useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button } from '../../components/ui.jsx';

export default function AITools() {
  const [assistMsg, setAssistMsg] = useState('Draft a letter approving a housing grant application.');
  const [assistOut, setAssistOut] = useState('');
  const [queryMsg, setQueryMsg] = useState('How many members have income below 100000?');
  const [queryOut, setQueryOut] = useState(null);
  const [busy, setBusy] = useState(false);

  const runAssist = async () => {
    setBusy(true);
    try { setAssistOut((await api.post('/admin/ai/assist', { message: assistMsg })).data.answer); }
    finally { setBusy(false); }
  };
  const runQuery = async () => {
    setBusy(true);
    try { setQueryOut((await api.post('/admin/ai/query', { prompt: queryMsg })).data); }
    catch (e) { setQueryOut({ error: e.response?.data?.error?.message || 'Failed' }); }
    finally { setBusy(false); }
  };

  return (
    <Layout>
      <PageHeader title="AI Tools" />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold">Draft / Summarize</h2>
          <textarea className="w-full rounded-md border border-gray-300 p-2 text-sm" rows={3} value={assistMsg} onChange={(e) => setAssistMsg(e.target.value)} />
          <Button className="mt-2" onClick={runAssist} disabled={busy}>Generate</Button>
          {assistOut && <pre className="mt-3 whitespace-pre-wrap rounded bg-gray-50 p-3 text-sm">{assistOut}</pre>}
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold">Natural-language report</h2>
          <p className="mb-2 text-xs text-gray-500">Generates a <b>read-only</b> aggregation, validated before running.</p>
          <textarea className="w-full rounded-md border border-gray-300 p-2 text-sm" rows={3} value={queryMsg} onChange={(e) => setQueryMsg(e.target.value)} />
          <Button className="mt-2" onClick={runQuery} disabled={busy}>Run</Button>
          {queryOut && (
            <pre className="mt-3 max-h-64 overflow-auto rounded bg-gray-50 p-3 text-xs">{JSON.stringify(queryOut, null, 2)}</pre>
          )}
        </Card>
      </div>
    </Layout>
  );
}
