import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Badge, statusColor } from '../../components/ui.jsx';

export default function Applications() {
  const [apps, setApps] = useState([]);
  useEffect(() => { api.get('/citizen/applications').then((r) => setApps(r.data)); }, []);

  return (
    <Layout>
      <PageHeader title="My Applications" />
      <div className="space-y-4">
        {apps.map((a) => (
          <Card key={a._id}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{a.scheme?.name}</h3>
              <Badge color={statusColor(a.status)}>{a.status}</Badge>
            </div>
            {/* timestamped timeline */}
            <ol className="mt-3 space-y-1 border-l-2 border-gray-200 pl-4 text-sm">
              {a.history.map((h, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[1.35rem] top-1 h-2 w-2 rounded-full bg-brand-500" />
                  <span className="capitalize font-medium">{h.status.replace('_', ' ')}</span>
                  <span className="text-gray-400"> · {new Date(h.at).toLocaleString()}</span>
                  {h.remarks && <div className="text-gray-500">{h.remarks}</div>}
                </li>
              ))}
            </ol>
          </Card>
        ))}
        {apps.length === 0 && <p className="text-gray-400">You have not applied to any schemes yet.</p>}
      </div>
    </Layout>
  );
}
