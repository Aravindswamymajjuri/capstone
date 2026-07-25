import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, PageHeader, StatCard, Badge, SectionTitle, Loading, EmptyState, statusColor } from '../../components/ui.jsx';

export default function CitizenDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/citizen/me'),
      api.get('/citizen/applications'),
      api.get('/citizen/schemes'),
      api.get('/citizen/certificates'),
    ]).then(([me, apps, schemes, certs]) =>
      setData({ member: me.data.member, apps: apps.data, schemes: schemes.data, certs: certs.data })
    );
  }, []);

  if (!data) return <Layout><Loading /></Layout>;

  const { member, apps, schemes, certs } = data;
  const appliedIds = new Set(apps.map((a) => a.scheme?._id));
  const eligibleNew = schemes.filter((s) => s.eligible && !appliedIds.has(s._id));

  if (!member) {
    return (
      <Layout>
        <PageHeader eyebrow="Citizen portal" title="Welcome to GramSeva" />
        <EmptyState
          icon={<Icon name="user" size={22} />}
          title="No member profile linked yet"
          hint="Visit the Panchayat office — staff will register your details and link them to this account. Then you can apply for schemes and download certificates here."
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <PageHeader eyebrow="Citizen portal" title={`Namaste, ${member.name.split(' ')[0]}`} subtitle={`${member.address?.village} · ${member.address?.pincode}`} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={<Icon name="file" />} label="My applications" value={apps.length} />
        <StatCard icon={<Icon name="check" />} label="Approved" value={apps.filter((a) => a.status === 'approved').length} />
        <StatCard icon={<Icon name="layers" />} label="Schemes you qualify for" value={eligibleNew.length} accent />
        <StatCard icon={<Icon name="award" />} label="My certificates" value={certs.length} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Recent applications */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>Recent applications</SectionTitle>
            <Link to="/citizen/applications" className="text-sm text-brand-700 hover:underline">View all →</Link>
          </div>
          {apps.length === 0 ? (
            <EmptyState
              icon={<Icon name="file" size={22} />}
              title="You haven't applied yet"
              hint="Browse the schemes you're eligible for and apply in a few clicks."
            >
              <Link to="/citizen/schemes" className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
                Explore schemes <Icon name="arrow" size={15} />
              </Link>
            </EmptyState>
          ) : (
            <div className="space-y-2">
              {apps.slice(0, 4).map((a) => (
                <Card key={a._id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-medium text-brand-900">{a.scheme?.name}</div>
                    <div className="text-xs text-gray-400">Updated {new Date(a.history.at(-1)?.at || a.updatedAt).toLocaleDateString()}</div>
                  </div>
                  <Badge color={statusColor(a.status)}>{a.status.replace('_', ' ')}</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recommended schemes */}
        <div>
          <SectionTitle className="mb-3">Recommended for you</SectionTitle>
          {eligibleNew.length === 0 ? (
            <Card><p className="text-sm text-gray-500">No new schemes to recommend right now.</p></Card>
          ) : (
            <div className="space-y-2">
              {eligibleNew.slice(0, 3).map((s) => (
                <Card key={s._id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-brand-900">{s.name}</span>
                    <Badge color="green">Eligible</Badge>
                  </div>
                  {s.benefit && <p className="mt-1 text-xs text-gray-500">{s.benefit}</p>}
                  <Link to="/citizen/schemes" className="mt-2 inline-flex items-center gap-1 text-sm text-brand-700 hover:underline">
                    Apply now <Icon name="arrow" size={14} />
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
