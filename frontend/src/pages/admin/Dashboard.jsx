import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, PageHeader, StatCard, Button, SectionTitle, Loading, Badge, statusColor } from '../../components/ui.jsx';

const STATUSES = ['submitted', 'under_review', 'forwarded', 'approved', 'rejected'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get('/admin/reports/stats').then((r) => setStats(r.data));
    api.get('/admin/reports/monthly').then((r) => setReport(r.data));
  }, []);

  const exportReport = async (format) => {
    const r = await api.get(`/admin/reports/monthly?format=${format}`, { responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monthly-report.${format}`;
    a.click();
  };

  if (!stats) return <Layout><Loading /></Layout>;

  const byStatus = stats.applicationsByStatus || {};
  const maxRow = Math.max(1, ...(report || []).flatMap((r) => [r.newMembers, r.certificates]));

  return (
    <Layout>
      <PageHeader eyebrow="Administration" title="Panchayat overview" subtitle="Live figures across members, applications, and certificates.">
        <Button variant="ghost" onClick={() => exportReport('csv')}><Icon name="download" size={16} /> CSV</Button>
        <Button onClick={() => exportReport('pdf')}><Icon name="download" size={16} /> PDF report</Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={<Icon name="users" />} label="Total members" value={stats.totalMembers} />
        <StatCard icon={<Icon name="clock" />} label="Pending applications" value={stats.pendingApplications} accent />
        <StatCard icon={<Icon name="award" />} label="Certificates this month" value={stats.certificatesThisMonth} />
        <StatCard icon={<Icon name="layers" />} label="Active schemes" value={stats.activeSchemes} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Monthly report — mini bar chart */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <SectionTitle>Monthly activity</SectionTitle>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-brand-500" /> New members</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-accent-400" /> Certificates</span>
            </div>
          </div>
          {!report?.length ? (
            <p className="py-8 text-center text-sm text-gray-400">No activity recorded yet.</p>
          ) : (
            <div className="flex items-end gap-4 overflow-x-auto pb-2" style={{ minHeight: 160 }}>
              {report.map((r) => (
                <div key={r.month} className="flex flex-1 flex-col items-center gap-1" style={{ minWidth: 44 }}>
                  <div className="flex h-32 items-end gap-1">
                    <div className="w-3 rounded-t bg-brand-500" style={{ height: `${(r.newMembers / maxRow) * 100}%` }} title={`${r.newMembers} members`} />
                    <div className="w-3 rounded-t bg-accent-400" style={{ height: `${(r.certificates / maxRow) * 100}%` }} title={`${r.certificates} certificates`} />
                  </div>
                  <span className="text-[10px] text-gray-400">{r.month.slice(5)}/{r.month.slice(2, 4)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Applications pipeline */}
        <Card>
          <SectionTitle className="mb-4">Applications pipeline</SectionTitle>
          <div className="space-y-2.5">
            {STATUSES.map((s) => (
              <div key={s} className="flex items-center justify-between">
                <Badge color={statusColor(s)}>{s.replace('_', ' ')}</Badge>
                <span className="font-display text-lg font-semibold text-brand-900">{byStatus[s] || 0}</span>
              </div>
            ))}
          </div>
          <Link to="/admin/applications" className="mt-4 inline-flex items-center gap-1 text-sm text-brand-700 hover:underline">
            Review approvals <Icon name="arrow" size={14} />
          </Link>
        </Card>
      </div>

      {/* Quick links */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['/admin/users', 'users', 'Manage users'],
          ['/admin/schemes', 'layers', 'Manage schemes'],
          ['/admin/audit', 'shield', 'Audit log'],
          ['/admin/ai', 'sparkles', 'AI tools'],
        ].map(([to, icon, label]) => (
          <Link key={to} to={to} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm hover:border-brand-300 hover:bg-brand-50">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-100 text-brand-700"><Icon name={icon} size={16} /></span>
            <span className="flex-1 font-medium text-brand-900">{label}</span>
            <Icon name="arrow" size={15} className="text-gray-300" />
          </Link>
        ))}
      </div>
    </Layout>
  );
}
