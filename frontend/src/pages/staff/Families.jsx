import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Input, Select, Badge, PageHeader, SectionTitle, EmptyState, Loading } from '../../components/ui.jsx';
import { useFeedback } from '../../components/feedback.jsx';

const RELATIONS = ['head', 'spouse', 'son', 'daughter', 'parent', 'other'];
const blankFamily = { name: '', address: { line: '', village: '', district: '', pincode: '' } };
const blankMember = { name: '', dob: '', gender: 'male', relation: 'head', income: '' };

export default function Families() {
  const { toast } = useFeedback();
  const [families, setFamilies] = useState(null);
  const [q, setQ] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [family, setFamily] = useState(blankFamily);
  const [selected, setSelected] = useState(null); // { ...family, members }
  const [member, setMember] = useState(blankMember);
  const [error, setError] = useState('');

  const load = () => api.get(`/staff/families?q=${encodeURIComponent(q)}`).then((r) => setFamilies(r.data));
  useEffect(() => { load(); }, []); // eslint-disable-line

  const open = async (f) => {
    const { data } = await api.get(`/staff/families/${f._id}`);
    setSelected(data);
    setMember(blankMember);
  };

  const createFamily = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/staff/families', family);
      setFamily(blankFamily);
      setShowNew(false);
      toast(`Family created — ${data.code}`);
      await load();
      open(data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to create family');
    }
  };

  // Address is inherited from the family — members of a household share it.
  const addMember = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/staff/members', {
        ...member,
        income: Number(member.income) || 0,
        address: selected.address,
        family: selected._id,
      });
      setMember(blankMember);
      toast('Member added to family.');
      open(selected);
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to add member');
    }
  };

  if (!families) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <PageHeader eyebrow="Household records" title="Families" subtitle="Group residents into households — each family gets a unique ID.">
        <Button onClick={() => { setShowNew((v) => !v); setError(''); }}>
          <Icon name="plus" size={16} /> {showNew ? 'Close' : 'New family'}
        </Button>
      </PageHeader>

      {showNew && (
        <Card className="mb-6">
          <SectionTitle className="mb-3">Create a family</SectionTitle>
          <form onSubmit={createFamily} className="grid gap-3 md:grid-cols-2">
            <Input placeholder="Family / household name (e.g. Kumar)" value={family.name} onChange={(e) => setFamily({ ...family, name: e.target.value })} required />
            <Input placeholder="Address line" value={family.address.line} onChange={(e) => setFamily({ ...family, address: { ...family.address, line: e.target.value } })} required />
            <Input placeholder="Village" value={family.address.village} onChange={(e) => setFamily({ ...family, address: { ...family.address, village: e.target.value } })} required />
            <Input placeholder="Pincode (6 digits)" value={family.address.pincode} onChange={(e) => setFamily({ ...family, address: { ...family.address, pincode: e.target.value } })} required />
            <div className="md:col-span-2"><Button type="submit">Create family</Button></div>
          </form>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {/* Family list */}
        <div>
          <div className="mb-3 flex gap-2">
            <Input placeholder="Search by name, code or village" value={q} onChange={(e) => setQ(e.target.value)} />
            <Button variant="ghost" onClick={load}><Icon name="search" size={16} /></Button>
          </div>
          {families.length === 0 ? (
            <EmptyState icon={<Icon name="users" size={22} />} title="No families yet" hint="Create a family to start grouping residents into households." />
          ) : (
            <div className="space-y-2">
              {families.map((f) => (
                <button
                  key={f._id}
                  onClick={() => open(f)}
                  className={`flex w-full items-center justify-between rounded-xl border bg-white px-4 py-3 text-left transition-colors ${
                    selected?._id === f._id ? 'border-brand-500 ring-1 ring-brand-500/20' : 'border-line hover:border-brand-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-brand-900">{f.name}</span>
                      <Badge color="green">{f.code}</Badge>
                    </div>
                    <div className="text-sm text-gray-500">{f.address?.village} · {f.address?.pincode}</div>
                  </div>
                  <span className="flex items-center gap-1 text-sm text-gray-500">
                    <Icon name="user" size={15} /> {f.memberCount}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected family detail */}
        <div>
          {!selected ? (
            <Card><p className="py-8 text-center text-sm text-gray-400">Select a family to view its members.</p></Card>
          ) : (
            <Card>
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <SectionTitle>{selected.name}</SectionTitle>
                    <Badge color="green">{selected.code}</Badge>
                  </div>
                  <p className="text-sm text-gray-500">{selected.address?.line}, {selected.address?.village} · {selected.address?.pincode}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                {selected.members?.length ? selected.members.map((m) => (
                  <div key={m._id} className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-sm">
                    <span className="font-medium text-brand-900">{m.name}</span>
                    <span className="flex items-center gap-2 text-gray-500">
                      <span className="capitalize">{m.relation}</span>
                      {String(selected.headMember) === String(m._id) && <Badge color="amber">Head</Badge>}
                    </span>
                  </div>
                )) : <p className="text-sm text-gray-400">No members yet — add the head of the family below.</p>}
              </div>

              <form onSubmit={addMember} className="mt-5 grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
                <Input placeholder="Member name" value={member.name} onChange={(e) => setMember({ ...member, name: e.target.value })} required />
                <Input type="date" value={member.dob} onChange={(e) => setMember({ ...member, dob: e.target.value })} required />
                <Select value={member.gender} onChange={(e) => setMember({ ...member, gender: e.target.value })}>
                  <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </Select>
                <Select className="capitalize" value={member.relation} onChange={(e) => setMember({ ...member, relation: e.target.value })}>
                  {RELATIONS.map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
                </Select>
                <Input type="number" placeholder="Annual income" value={member.income} onChange={(e) => setMember({ ...member, income: e.target.value })} />
                <div className="sm:col-span-2"><Button type="submit"><Icon name="plus" size={16} /> Add to family</Button></div>
              </form>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
