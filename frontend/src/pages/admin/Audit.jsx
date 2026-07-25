import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, PageHeader, Table, Loading, EmptyState } from '../../components/ui.jsx';

export default function Audit() {
  const [logs, setLogs] = useState(null);
  useEffect(() => { api.get('/admin/audit').then((r) => setLogs(r.data)); }, []);

  return (
    <Layout>
      <PageHeader eyebrow="Accountability" title="Audit Log" subtitle="Every create, update, approval, and reissue — who did it and when." />
      <Card>
        {!logs ? <Loading /> : logs.length === 0 ? (
          <EmptyState icon={<Icon name="shield" size={22} />} title="No activity recorded yet" hint="Actions across the platform will appear here as they happen." />
        ) : (
          <Table columns={['When', 'Actor', 'Action', 'Target']}>
            {logs.map((l) => (
              <tr key={l._id} className="hover:bg-brand-50/40">
                <td className="whitespace-nowrap px-3 py-2.5 text-gray-500">{new Date(l.at).toLocaleString()}</td>
                <td className="px-3 py-2.5">
                  <span className="text-brand-900">{l.actor?.email || '—'}</span>
                  {l.actorRole && <span className="ml-1 text-xs text-gray-400">({l.actorRole})</span>}
                </td>
                <td className="px-3 py-2.5">
                  <code className="rounded bg-brand-50 px-1.5 py-0.5 text-xs text-brand-700">{l.action}</code>
                </td>
                <td className="px-3 py-2.5 text-gray-500">{l.targetType || '—'}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </Layout>
  );
}
