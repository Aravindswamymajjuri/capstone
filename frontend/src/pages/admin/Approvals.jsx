import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button, Badge, statusColor } from '../../components/ui.jsx';

export default function Approvals() {
  const [apps, setApps] = useState([]);
  // Admin decides only forwarded applications.
  const load = () => api.get('/admin/applications?status=forwarded').then((r) => setApps(r.data));
  useEffect(() => { load(); }, []);

  const decide = async (app, status) => {
    const remarks = prompt(`Remarks for ${status}:`) || '';
    await api.patch(`/admin/applications/${app._id}/decision`, { status, remarks });
    load();
  };

  // Preview a submitted document (admin is authorized on the staff document route).
  const preview = async (appId, idx) => {
    const r = await api.get(`/staff/applications/${appId}/documents/${idx}`, { responseType: 'blob' });
    window.open(URL.createObjectURL(r.data), '_blank');
  };

  return (
    <Layout>
      <PageHeader title="Application Approvals" />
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
                <Button onClick={() => decide(a, 'approved')}>Approve</Button>
                <Button className="bg-red-600 hover:bg-red-700" onClick={() => decide(a, 'rejected')}>Reject</Button>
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
            {/* Staff review trail — remarks admin needs before deciding. */}
            <div className="mt-2 border-t pt-2 text-xs">
              <span className="text-gray-400">Review history:</span>
              <ul className="mt-1 space-y-1">
                {a.history.map((h, i) => (
                  <li key={i}>
                    <span className="font-medium capitalize">{h.status.replace(/_/g, ' ')}</span>
                    <span className="text-gray-400"> · {h.by?.role || 'system'} · {new Date(h.at).toLocaleString()}</span>
                    {h.remarks && <span className="text-gray-700"> — “{h.remarks}”</span>}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
        {apps.length === 0 && <p className="text-gray-400">No applications awaiting approval.</p>}
      </div>
    </Layout>
  );
}
