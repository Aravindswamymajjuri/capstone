import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Badge, PageHeader, EmptyState, Loading, statusColor } from '../../components/ui.jsx';

export default function Applications() {
  const [apps, setApps] = useState(null);
  useEffect(() => { api.get('/citizen/applications').then((r) => setApps(r.data)); }, []);

  return (
    <Layout>
      <PageHeader eyebrow="Status" title="My Applications" subtitle="Track each application from submission to decision." />

      {!apps ? <Loading /> : apps.length === 0 ? (
        <EmptyState icon={<Icon name="file" size={22} />} title="No applications yet"
          hint="Browse the schemes you're eligible for and apply.">
          <Link to="/citizen/schemes" className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
            Explore schemes <Icon name="arrow" size={15} />
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {apps.map((a) => (
            <Card key={a._id}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-brand-900">{a.scheme?.name}</h3>
                <Badge color={statusColor(a.status)}>{a.status.replace(/_/g, ' ')}</Badge>
              </div>
              <ol className="mt-4 space-y-2 border-l-2 border-line pl-4 text-sm">
                {a.history.map((h, i) => {
                  const last = i === a.history.length - 1;
                  return (
                    <li key={i} className="relative">
                      <span className={`absolute -left-[1.35rem] top-1 h-2.5 w-2.5 rounded-full ${last ? 'bg-brand-600 ring-4 ring-brand-100' : 'bg-brand-300'}`} />
                      <span className="font-medium capitalize text-brand-900">{h.status.replace(/_/g, ' ')}</span>
                      <span className="text-gray-400"> · {new Date(h.at).toLocaleString()}</span>
                      {h.remarks && <div className="text-gray-500">“{h.remarks}”</div>}
                    </li>
                  );
                })}
              </ol>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
