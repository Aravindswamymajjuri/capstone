import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Input, Select, Field, Badge, PageHeader, SectionTitle, EmptyState, Loading } from '../../components/ui.jsx';
import { useFeedback } from '../../components/feedback.jsx';

const blank = {
  name: '', dob: '', gender: 'male', phone: '', income: '',
  address: { line: '', village: '', district: '', pincode: '' },
};

export default function Members() {
  const { toast } = useFeedback();
  const [members, setMembers] = useState(null);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = () => api.get(`/staff/members?q=${encodeURIComponent(q)}`).then((r) => setMembers(r.data));
  useEffect(() => { load(); }, []); // eslint-disable-line

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/staff/members', { ...form, income: Number(form.income) || 0 });
      setForm(blank);
      toast('Member registered.');
      load();
    } catch (err) {
      const d = err.response?.data?.error;
      setError((d?.message || 'Failed') + (d?.details?.existingId ? ' (duplicate detected)' : ''));
    }
  };

  // Update member info — backend records each change in changeHistory (no silent overwrite).
  const startEdit = (m) => setEditing({ _id: m._id, name: m.name, phone: m.phone || '', income: m.income || 0, address: { ...m.address } });
  const saveEdit = async () => {
    const { _id, ...patch } = editing;
    await api.patch(`/staff/members/${_id}`, { ...patch, income: Number(patch.income) || 0 });
    setEditing(null);
    toast('Member updated.');
    load();
  };

  const upload = async (memberId, file) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('type', 'aadhar');
    await api.post(`/staff/members/${memberId}/documents`, fd);
    toast('Document uploaded.');
    load();
  };

  // Documents are stored in the DB — fetch the bytes and open for preview.
  const previewDoc = async (memberId, docId) => {
    const r = await api.get(`/staff/members/${memberId}/documents/${docId}`, { responseType: 'blob' });
    window.open(URL.createObjectURL(r.data), '_blank');
  };

  return (
    <Layout>
      <PageHeader eyebrow="Resident records" title="Members" subtitle="Register residents, keep their details current, and attach supporting documents." />

      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <Card className="h-fit">
          <SectionTitle className="mb-4">Register member</SectionTitle>
          <form onSubmit={create} className="grid grid-cols-2 gap-3">
            <Field label="Full name" className="col-span-2"><Input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
            <Field label="Date of birth"><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required /></Field>
            <Field label="Gender">
              <Select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Phone"><Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Annual income"><Input type="number" placeholder="₹ / year" value={form.income} onChange={(e) => setForm({ ...form, income: e.target.value })} /></Field>
            <Field label="Address line" className="col-span-2"><Input placeholder="House / street" value={form.address.line} onChange={(e) => setForm({ ...form, address: { ...form.address, line: e.target.value } })} required /></Field>
            <Field label="Village"><Input placeholder="Village" value={form.address.village} onChange={(e) => setForm({ ...form, address: { ...form.address, village: e.target.value } })} required /></Field>
            <Field label="Pincode"><Input placeholder="6 digits" value={form.address.pincode} onChange={(e) => setForm({ ...form, address: { ...form.address, pincode: e.target.value } })} required /></Field>
            {error && <p className="col-span-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <div className="col-span-2"><Button type="submit" className="w-full"><Icon name="plus" size={16} /> Register member</Button></div>
          </form>
        </Card>

        <div>
          <div className="mb-3 flex gap-2">
            <Input placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
            <Button variant="ghost" onClick={load}><Icon name="search" size={16} /></Button>
          </div>
          {!members ? <Loading /> : members.length === 0 ? (
            <EmptyState icon={<Icon name="user" size={22} />} title="No members found" hint="Register a resident, or adjust your search." />
          ) : (
            <div className="space-y-2">
              {members.map((m) => (
                <Card key={m._id}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-brand-900">{m.name}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
                        <span>{m.address?.village} · {m.address?.pincode}</span>
                        <span className="text-gray-300">|</span>
                        <span>₹{m.income}/yr</span>
                        {m.changeHistory?.length > 0 && <Badge color="gray">{m.changeHistory.length} edits</Badge>}
                      </div>
                      {m.documents?.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {m.documents.map((d) => (
                            <button key={d._id} onClick={() => previewDoc(m._id, d._id)}
                              className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium capitalize text-brand-700 hover:bg-brand-100">
                              <Icon name="file" size={12} /> {d.type.replace(/_/g, ' ')}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <button className="text-brand-700 hover:underline" onClick={() => (editing?._id === m._id ? setEditing(null) : startEdit(m))}>
                        {editing?._id === m._id ? 'Cancel' : 'Edit'}
                      </button>
                      <label className="flex cursor-pointer items-center gap-1 text-brand-700 hover:underline">
                        <Icon name="upload" size={14} /> Upload
                        <input type="file" className="hidden" onChange={(e) => e.target.files[0] && upload(m._id, e.target.files[0])} />
                      </label>
                    </div>
                  </div>

                  {editing?._id === m._id && (
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
                      <Input placeholder="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                      <Input placeholder="Phone" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
                      <Input type="number" placeholder="Income" value={editing.income} onChange={(e) => setEditing({ ...editing, income: e.target.value })} />
                      <Input placeholder="Address line" value={editing.address.line} onChange={(e) => setEditing({ ...editing, address: { ...editing.address, line: e.target.value } })} />
                      <Input placeholder="Village" value={editing.address.village} onChange={(e) => setEditing({ ...editing, address: { ...editing.address, village: e.target.value } })} />
                      <Input placeholder="Pincode" value={editing.address.pincode} onChange={(e) => setEditing({ ...editing, address: { ...editing.address, pincode: e.target.value } })} />
                      <div className="col-span-2"><Button onClick={saveEdit}><Icon name="check" size={16} /> Save changes</Button></div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
