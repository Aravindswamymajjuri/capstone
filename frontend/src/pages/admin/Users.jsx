import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button, Input, Badge } from '../../components/ui.jsx';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ email: '', password: '', role: 'staff' });
  const [error, setError] = useState('');

  const load = () => api.get('/admin/users').then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/users', form);
      setForm({ email: '', password: '', role: 'staff' });
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed');
    }
  };

  const toggle = async (u) => { await api.patch(`/admin/users/${u.id}`, { isActive: !u.isActive }); load(); };
  const resetPw = async (u) => {
    const pw = prompt(`New password for ${u.email} (min 8 chars)`);
    if (pw) { await api.patch(`/admin/users/${u.id}`, { password: pw }); alert('Password reset'); }
  };

  return (
    <Layout>
      <PageHeader title="User Management" />
      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">Create staff / admin</h2>
        <form onSubmit={create} className="flex flex-wrap gap-3">
          <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <select className="rounded-md border border-gray-300 px-3 py-2 text-sm" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
          <Button type="submit">Create</Button>
        </form>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </Card>

      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="py-1">Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="py-2">{u.email}</td>
                <td className="capitalize">{u.role}</td>
                <td><Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'active' : 'inactive'}</Badge></td>
                <td className="space-x-2 text-right">
                  <button className="text-brand-700 hover:underline" onClick={() => toggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                  <button className="text-blue-600 hover:underline" onClick={() => resetPw(u)}>Reset PW</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Layout>
  );
}
