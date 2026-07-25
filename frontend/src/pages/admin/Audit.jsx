import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card } from '../../components/ui.jsx';

export default function Audit() {
  const [logs, setLogs] = useState([]);
  useEffect(() => { api.get('/admin/audit').then((r) => setLogs(r.data)); }, []);

  return (
    <Layout>
      <PageHeader title="Audit Log" />
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="py-1">When</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l._id} className="border-t">
                <td className="py-1 text-gray-500">{new Date(l.at).toLocaleString()}</td>
                <td>{l.actor?.email || '—'} <span className="text-gray-400">({l.actorRole})</span></td>
                <td className="font-mono text-xs">{l.action}</td>
                <td className="text-gray-500">{l.targetType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Layout>
  );
}
