import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Badge, PageHeader, EmptyState, Loading, statusColor } from '../../components/ui.jsx';
import { useFeedback } from '../../components/feedback.jsx';

const FILTERS = [['', 'All'], ['submitted', 'New'], ['under_review', 'Reviewing'], ['forwarded', 'Forwarded'], ['approved', 'Approved'], ['rejected', 'Rejected']];

export default function Applications() {
  const { ask, toast } = useFeedback();
  const [apps, setApps] = useState(null);
  const [filter, setFilter] = useState('');
  const load = () => api.get(`/staff/applications${filter ? `?status=${filter}` : ''}`).then((r) => setApps(r.data));
  useEffect(() => { load(); }, [filter]); // eslint-disable-line

  // Staff can only move submitted -> under_review -> forwarded. Never approve.
  const move = async (app, status, label) => {
    const remarks = await ask({
      title: label,
      message: `${app.scheme?.name} — ${app.member?.name}`,
      label: 'Remarks (optional)',
      placeholder: 'Notes for the record',
      confirmText: label,
    });
    if (remarks === null) return;
    await api.patch(`/staff/applications/${app._id}/review`, { status, remarks });
    toast(status === 'forwarded' ? 'Forwarded to admin.' : 'Marked under review.');
    load();
  };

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
      <PageHeader eyebrow="Verification" title="Applications" subtitle="Verify documents and move applications toward an admin decision." />

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={`rounded-full px-3 py-1 text-sm transition-colors ${filter === val ? 'bg-brand-700 text-white' : 'bg-white text-gray-600 ring-1 ring-line hover:bg-brand-50'}`}>
            {label}
          </button>
        ))}
      </div>

      {!apps ? <Loading /> : apps.length === 0 ? (
        <EmptyState icon={<Icon name="file" size={22} />} title="No applications here" hint="Nothing matches this filter yet." />
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <Card key={a._id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-brand-900">{a.scheme?.name}</div>
                  <div className="text-sm text-gray-500">{a.member?.name} · {a.member?.address?.village}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge color={statusColor(a.status)}>{a.status.replace(/_/g, ' ')}</Badge>
                  {nextActions(a.status).map(([s, label]) => (
                    <Button key={s} onClick={() => move(a, s, label)}><Icon name="arrow" size={15} /> {label}</Button>
                  ))}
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
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
