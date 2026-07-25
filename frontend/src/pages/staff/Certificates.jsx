import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Select, Field, Badge, PageHeader, SectionTitle, Table, EmptyState, Loading } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFeedback } from '../../components/feedback.jsx';

export default function Certificates() {
  const { user } = useAuth();
  const { toast } = useFeedback();
  const isAdmin = user?.role === 'admin';
  const [members, setMembers] = useState([]);
  const [certs, setCerts] = useState(null);
  const [memberId, setMemberId] = useState('');
  const [type, setType] = useState('income');

  const load = () => {
    api.get('/staff/members').then((r) => setMembers(r.data));
    api.get('/staff/certificates').then((r) => setCerts(r.data));
  };
  useEffect(() => { load(); }, []);

  const generate = async (e) => {
    e.preventDefault();
    await api.post('/staff/certificates', { memberId, type });
    toast('Certificate generated.');
    load();
  };

  const reissue = async (c) => { await api.post(`/admin/certificates/${c._id}/reissue`); toast('Certificate reissued.'); load(); };

  return (
    <Layout>
      <PageHeader eyebrow="Official documents" title="Certificates" subtitle="Generate signed income, residence, and birth certificates from member records." />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit">
          <SectionTitle className="mb-4">Generate certificate</SectionTitle>
          <form onSubmit={generate} className="space-y-3">
            <Field label="Member">
              <Select value={memberId} onChange={(e) => setMemberId(e.target.value)} required>
                <option value="">Select a member</option>
                {members.map((m) => <option key={m._id} value={m._id}>{m.name} — {m.address?.village}</option>)}
              </Select>
            </Field>
            <Field label="Certificate type">
              <Select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="income">Income</option>
                <option value="residence">Residence</option>
                <option value="birth">Birth</option>
              </Select>
            </Field>
            <Button type="submit" className="w-full"><Icon name="award" size={16} /> Generate PDF</Button>
          </form>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>Issued certificates</SectionTitle>
            <span className="text-sm text-gray-400">{certs?.length ?? 0} total</span>
          </div>
          {!certs ? <Loading /> : certs.length === 0 ? (
            <EmptyState icon={<Icon name="award" size={22} />} title="No certificates issued yet" hint="Generate one using the form on the left." />
          ) : (
            <Table columns={['Serial', 'Type', 'Issued', ...(isAdmin ? [''] : [])]}>
              {certs.map((c) => (
                <tr key={c._id} className="hover:bg-brand-50/40">
                  <td className="px-3 py-2.5 font-mono text-xs text-brand-900">
                    {c.serial} {c.reissuedFrom && <Badge color="amber">reissue</Badge>}
                  </td>
                  <td className="px-3 py-2.5 capitalize">{c.type}</td>
                  <td className="px-3 py-2.5 text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                  {isAdmin && <td className="px-3 py-2.5 text-right"><button className="text-brand-700 hover:underline" onClick={() => reissue(c)}>Reissue</button></td>}
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </div>
    </Layout>
  );
}
