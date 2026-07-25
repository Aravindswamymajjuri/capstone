import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button, Badge, statusColor } from '../../components/ui.jsx';

export default function Applications() {
  const [apps, setApps] = useState([]);
  const load = () => api.get('/staff/applications').then((r) => setApps(r.data));
  useEffect(() => { load(); }, []);

  // Staff can only move submitted -> under_review -> forwarded. Never approve.
  const move = async (app, status) => {
    const remarks = prompt(`Remarks (${status}):`) || '';
    await api.patch(`/staff/applications/${app._id}/review`, { status, remarks });
    load();
  };

  // Fetch with the auth token as a blob, then open for inline preview.
  const preview = async (appId, idx) => {
    const r = await api.get(`/staff/applications/${appId}/documents/${idx}`, { responseType: 'blob' });
    window.open(URL.createObjectURL(r.data), '_blank');
  };

  const nextActions = (status) => {
    if (status === 'submitted') return [['under_review', 'Start review']];
    if (status === 'under_review') return [['forwarded', 'Forward to Admin']];
    return [];
  };

  return (
    <Layout>
      <PageHeader title="Applications" />
      <div className="space-y-3">
        {apps.map((a) => (
          <Card key={a._id}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{a.scheme?.name}</div>
                <div className="text-sm text-gray-500">{a.member?.name} · {a.member?.address?.village}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge color={statusColor(a.status)}>{a.status}</Badge>
                {nextActions(a.status).map(([s, label]) => (
                  <Button key={s} onClick={() => move(a, s)}>{label}</Button>
                ))}
              </div>
            </div>
            {a.documents?.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t pt-2 text-xs text-gray-600">
                <span className="text-gray-400">Documents:</span>
                {a.documents.map((d, i) => (
                  <button key={i} onClick={() => preview(a._id, i)} className="rounded bg-gray-100 px-2 py-0.5 capitalize text-blue-600 hover:bg-gray-200 hover:underline">
                    {d.type.replace(/_/g, ' ')} 🔍
                  </button>
                ))}
              </div>
            )}
          </Card>
        ))}
        {apps.length === 0 && <p className="text-gray-400">No applications.</p>}
      </div>
    </Layout>
  );
}
