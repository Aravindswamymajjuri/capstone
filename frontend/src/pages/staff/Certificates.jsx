import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button, Input } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Certificates() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [members, setMembers] = useState([]);
  const [certs, setCerts] = useState([]);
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
    load();
  };

  // Admin-only: reissue overrides a prior certificate (POST /admin/certificates/:id/reissue).
  const reissue = async (c) => {
    await api.post(`/admin/certificates/${c._id}/reissue`);
    load();
  };

  return (
    <Layout>
      <PageHeader title="Certificates" />
      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">Generate certificate</h2>
        <form onSubmit={generate} className="flex flex-wrap gap-3">
          <select className="rounded-md border border-gray-300 px-3 py-2 text-sm" value={memberId} onChange={(e) => setMemberId(e.target.value)} required>
            <option value="">Select member</option>
            {members.map((m) => <option key={m._id} value={m._id}>{m.name} — {m.address?.village}</option>)}
          </select>
          <select className="rounded-md border border-gray-300 px-3 py-2 text-sm" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="income">Income</option><option value="residence">Residence</option><option value="birth">Birth</option>
          </select>
          <Button type="submit">Generate PDF</Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Issued certificates</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="py-1">Serial</th><th>Type</th><th>Issued</th>{isAdmin && <th></th>}</tr></thead>
          <tbody>
            {certs.map((c) => (
              <tr key={c._id} className="border-t">
                <td className="py-1 font-mono text-xs">{c.serial}{c.reissuedFrom && <span className="ml-1 text-amber-600">(reissue)</span>}</td>
                <td className="capitalize">{c.type}</td>
                <td className="text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                {isAdmin && <td className="text-right"><button className="text-blue-600 hover:underline" onClick={() => reissue(c)}>Reissue</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Layout>
  );
}
