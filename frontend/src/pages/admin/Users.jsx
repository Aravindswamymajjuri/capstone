import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Input, Select, Field, Badge, PageHeader, SectionTitle, Table, Loading } from '../../components/ui.jsx';
import { useFeedback } from '../../components/feedback.jsx';

export default function Users() {
  const { ask, toast } = useFeedback();
  const [users, setUsers] = useState(null);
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
      toast('Account created.');
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed');
    }
  };

  const toggle = async (u) => {
    await api.patch(`/admin/users/${u.id}`, { isActive: !u.isActive });
    toast(u.isActive ? 'Account deactivated.' : 'Account activated.');
    load();
  };
  const resetPw = async (u) => {
    const pw = await ask({
      title: 'Reset password',
      message: u.email,
      label: 'New password',
      placeholder: 'Min 8 characters',
      type: 'password',
      confirmText: 'Reset',
    });
    if (pw === null) return;
    if (pw.length < 8) return toast('Password must be at least 8 characters.', 'error');
    await api.patch(`/admin/users/${u.id}`, { password: pw });
    toast('Password reset.');
  };

  return (
    <Layout>
      <PageHeader eyebrow="Access control" title="User Management" subtitle="Create staff and admin accounts, deactivate access, and reset passwords." />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit">
          <SectionTitle className="mb-4">Create staff / admin</SectionTitle>
          <form onSubmit={create} className="space-y-3">
            <Field label="Email"><Input type="email" placeholder="name@panchayat.gov" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Field>
            <Field label="Temporary password"><Input type="password" placeholder="Min 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></Field>
            <Field label="Role">
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="staff">Staff</option>
                <option value="admin">Administrator</option>
              </Select>
            </Field>
            {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full"><Icon name="plus" size={16} /> Create account</Button>
          </form>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>All accounts</SectionTitle>
            <span className="text-sm text-gray-400">{users?.length ?? 0} users</span>
          </div>
          {!users ? <Loading /> : (
            <Table columns={['Email', 'Role', 'Status', '']}>
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-brand-50/40">
                  <td className="px-3 py-2.5 font-medium text-brand-900">{u.email}</td>
                  <td className="px-3 py-2.5 capitalize text-gray-600">{u.role}</td>
                  <td className="px-3 py-2.5"><Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'active' : 'inactive'}</Badge></td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="flex justify-end gap-3 text-sm">
                      <button className="text-brand-700 hover:underline" onClick={() => toggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                      <button className="text-gray-500 hover:underline" onClick={() => resetPw(u)}>Reset PW</button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </div>
    </Layout>
  );
}
