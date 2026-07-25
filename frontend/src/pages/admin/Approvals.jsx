import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Badge, PageHeader, EmptyState, Loading, statusColor } from '../../components/ui.jsx';
import { useFeedback } from '../../components/feedback.jsx';

export default function Approvals() {
  const { ask, toast } = useFeedback();
  const [apps, setApps] = useState(null);
  // Admin decides only forwarded applications.
  const load = () => api.get('/admin/applications?status=forwarded').then((r) => setApps(r.data));
  useEffect(() => { load(); }, []);

  const decide = async (app, status) => {
    const approve = status === 'approved';
    const remarks = await ask({
      title: `${approve ? 'Approve' : 'Reject'} application`,
      message: `${app.scheme?.name} — ${app.member?.name}`,
      label: 'Remarks (optional)',
      placeholder: approve ? 'Approved as eligible' : 'Reason for rejection',
      confirmText: approve ? 'Approve' : 'Reject',
      tone: approve ? 'primary' : 'danger',
    });
    if (remarks === null) return; // cancelled
    await api.patch(`/admin/applications/${app._id}/decision`, { status, remarks });
    toast(`Application ${status}.`);
    load();
  };

  const preview = async (appId, idx) => {
    const r = await api.get(`/staff/applications/${appId}/documents/${idx}`, { responseType: 'blob' });
    window.open(URL.createObjectURL(r.data), '_blank');
  };

  return (
    <Layout>
      <PageHeader eyebrow="Decisions" title="Application Approvals" subtitle="Review staff-verified applications, inspect documents, then approve or reject." />
      {!apps ? <Loading /> : apps.length === 0 ? (
        <EmptyState icon={<Icon name="check" size={22} />} title="Nothing awaiting approval" hint="Applications forwarded by staff will appear here for your decision." />
      ) : (
        <div className="space-y-4">
          {apps.map((a) => (
            <Card key={a._id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-brand-900">{a.scheme?.name}</h3>
                  <p className="text-sm text-gray-500">{a.member?.name} · {a.member?.address?.village}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge color={statusColor(a.status)}>{a.status.replace(/_/g, ' ')}</Badge>
                  <Button onClick={() => decide(a, 'approved')}><Icon name="check" size={16} /> Approve</Button>
                  <Button variant="danger" onClick={() => decide(a, 'rejected')}>Reject</Button>
                </div>
              </div>

              {a.documents?.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <span className="text-xs uppercase tracking-wide text-gray-400">Documents</span>
                  {a.documents.map((d, i) => (
                    <button key={i} onClick={() => preview(a._id, i)}
                      className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2.5 py-1 text-xs font-medium capitalize text-brand-700 hover:bg-brand-100">
                      <Icon name="file" size={13} /> {d.type.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-3 border-t border-line pt-3">
                <span className="text-xs uppercase tracking-wide text-gray-400">Review history</span>
                <ol className="mt-2 space-y-1.5 border-l-2 border-line pl-4 text-sm">
                  {a.history.map((h, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[1.32rem] top-1.5 h-2 w-2 rounded-full bg-brand-400" />
                      <span className="font-medium capitalize text-brand-900">{h.status.replace(/_/g, ' ')}</span>
                      <span className="text-gray-400"> · {h.by?.role || 'system'} · {new Date(h.at).toLocaleString()}</span>
                      {h.remarks && <span className="text-gray-600"> — “{h.remarks}”</span>}
                    </li>
                  ))}
                </ol>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
