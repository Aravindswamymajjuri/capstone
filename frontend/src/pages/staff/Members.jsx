import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button, Input } from '../../components/ui.jsx';

const blank = {
  name: '', dob: '', gender: 'male', phone: '', income: '',
  address: { line: '', village: '', district: '', pincode: '' },
};

export default function Members() {
  const [members, setMembers] = useState([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // { _id, phone, income, address }

  const load = () => api.get(`/staff/members?q=${encodeURIComponent(q)}`).then((r) => setMembers(r.data));
  useEffect(() => { load(); }, []); // eslint-disable-line

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/staff/members', { ...form, income: Number(form.income) || 0 });
      setForm(blank);
      load();
    } catch (err) {
      const d = err.response?.data?.error;
      setError(d?.message + (d?.details?.existingId ? ' (duplicate detected)' : '') || 'Failed');
    }
  };

  // Update member info — backend records each change in changeHistory (no silent overwrite).
  const startEdit = (m) => setEditing({ _id: m._id, name: m.name, phone: m.phone || '', income: m.income || 0, address: { ...m.address } });
  const saveEdit = async () => {
    const { _id, ...patch } = editing;
    await api.patch(`/staff/members/${_id}`, { ...patch, income: Number(patch.income) || 0 });
    setEditing(null);
    load();
  };

  const upload = async (memberId, file) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('type', 'aadhar');
    await api.post(`/staff/members/${memberId}/documents`, fd);
    alert('Document uploaded');
    load();
  };

  return (
    <Layout>
      <PageHeader title="Members" />
      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">Register member</h2>
        <form onSubmit={create} className="grid grid-cols-2 gap-3">
          <Input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required />
          <select className="rounded-md border border-gray-300 px-3 py-2 text-sm" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
          </select>
          <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input placeholder="Annual income" type="number" value={form.income} onChange={(e) => setForm({ ...form, income: e.target.value })} />
          <Input placeholder="Address line" value={form.address.line} onChange={(e) => setForm({ ...form, address: { ...form.address, line: e.target.value } })} required />
          <Input placeholder="Village" value={form.address.village} onChange={(e) => setForm({ ...form, address: { ...form.address, village: e.target.value } })} required />
          <Input placeholder="Pincode (6 digits)" value={form.address.pincode} onChange={(e) => setForm({ ...form, address: { ...form.address, pincode: e.target.value } })} required />
          <div className="col-span-2"><Button type="submit">Register</Button></div>
        </form>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </Card>

      <div className="mb-3 flex gap-2">
        <Input placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button onClick={load}>Search</Button>
      </div>
      <div className="space-y-2">
        {members.map((m) => (
          <Card key={m._id}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{m.name}</div>
                <div className="text-sm text-gray-500">{m.address?.village} · {m.address?.pincode} · ₹{m.income}/yr · {m.documents?.length || 0} docs · {m.changeHistory?.length || 0} edits</div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <button className="text-blue-600 hover:underline" onClick={() => (editing?._id === m._id ? setEditing(null) : startEdit(m))}>
                  {editing?._id === m._id ? 'Cancel' : 'Edit'}
                </button>
                <label className="cursor-pointer text-brand-700 hover:underline">
                  Upload doc
                  <input type="file" className="hidden" onChange={(e) => e.target.files[0] && upload(m._id, e.target.files[0])} />
                </label>
              </div>
            </div>

            {editing?._id === m._id && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3">
                <Input placeholder="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                <Input placeholder="Phone" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
                <Input type="number" placeholder="Income" value={editing.income} onChange={(e) => setEditing({ ...editing, income: e.target.value })} />
                <Input placeholder="Address line" value={editing.address.line} onChange={(e) => setEditing({ ...editing, address: { ...editing.address, line: e.target.value } })} />
                <Input placeholder="Village" value={editing.address.village} onChange={(e) => setEditing({ ...editing, address: { ...editing.address, village: e.target.value } })} />
                <Input placeholder="Pincode" value={editing.address.pincode} onChange={(e) => setEditing({ ...editing, address: { ...editing.address, pincode: e.target.value } })} />
                <div className="col-span-2"><Button onClick={saveEdit}>Save changes</Button></div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </Layout>
  );
}
