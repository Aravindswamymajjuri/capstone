import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, PageHeader, StatCard, Badge, SectionTitle, Loading, EmptyState, statusColor } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const OPEN = ['submitted', 'under_review'];

export default function StaffDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/staff/members'),
      api.get('/staff/applications'),
      api.get('/staff/certificates'),
    ]).then(([m, a, c]) => setData({ members: m.data, apps: a.data, certs: c.data }));
  }, []);

  if (!data) return <Layout><Loading /></Layout>;

  const queue = data.apps.filter((a) => OPEN.includes(a.status));
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const certsThisMonth = data.certs.filter((c) => new Date(c.createdAt) >= monthStart).length;

  return (
    <Layout>
      <PageHeader eyebrow="Staff workspace" title={`Welcome, ${user?.email?.split('@')[0]}`} subtitle="Your desk for member records, applications, and certificates.">
        <Link to="/staff/members" className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          <Icon name="plus" size={16} /> Register member
        </Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={<Icon name="users" />} label="Registered members" value={data.members.length} />
        <StatCard icon={<Icon name="clock" />} label="Awaiting your review" value={queue.length} accent />
        <StatCard icon={<Icon name="file" />} label="Applications total" value={data.apps.length} />
        <StatCard icon={<Icon name="award" />} label="Certificates this month" value={certsThisMonth} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Review queue */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>Review queue</SectionTitle>
            <Link to="/staff/applications" className="text-sm text-brand-700 hover:underline">Open queue →</Link>
          </div>
          {queue.length === 0 ? (
            <EmptyState icon={<Icon name="check" size={22} />} title="All caught up" hint="No applications are waiting for verification right now." />
          ) : (
            <div className="space-y-2">
              {queue.slice(0, 5).map((a) => (
                <Card key={a._id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-medium text-brand-900">{a.scheme?.name}</div>
                    <div className="text-sm text-gray-500">{a.member?.name} · {a.member?.address?.village}</div>
                  </div>
                  <Badge color={statusColor(a.status)}>{a.status.replace('_', ' ')}</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div>
          <SectionTitle className="mb-3">Quick actions</SectionTitle>
          <Card className="divide-y divide-line p-0">
            {[
              ['/staff/members', 'user', 'Register a member'],
              ['/staff/applications', 'file', 'Process applications'],
              ['/staff/certificates', 'award', 'Generate a certificate'],
            ].map(([to, icon, label]) => (
              <Link key={to} to={to} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-brand-50">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-100 text-brand-700"><Icon name={icon} size={16} /></span>
                <span className="flex-1 text-brand-900">{label}</span>
                <Icon name="arrow" size={15} className="text-gray-300" />
              </Link>
            ))}
          </Card>
        </div>
      </div>
    </Layout>
  );
}
