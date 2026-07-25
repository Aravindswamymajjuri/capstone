import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button, Input, Badge } from '../../components/ui.jsx';

const blank = { name: '', description: '', benefit: '', requiredDocuments: '', eligibility: '' };

export default function Schemes() {
  const [schemes, setSchemes] = useState([]);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');

  const load = () => api.get('/admin/schemes').then((r) => setSchemes(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // eligibility entered as "income lte 100000" lines
      const eligibility = form.eligibility.split('\n').filter(Boolean).map((line) => {
        const [field, op, value] = line.trim().split(/\s+/);
        return { field, op, value: isNaN(Number(value)) ? value : Number(value), label: line.trim() };
      });
      await api.post('/admin/schemes', {
        name: form.name,
        description: form.description,
        benefit: form.benefit,
        requiredDocuments: form.requiredDocuments.split(',').map((s) => s.trim()).filter(Boolean),
        eligibility,
      });
      setForm(blank);
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed');
    }
  };

  const deactivate = async (s) => { await api.delete(`/admin/schemes/${s._id}`); load(); };

  return (
    <Layout>
      <PageHeader title="Scheme Management" />
      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">New scheme</h2>
        <form onSubmit={create} className="space-y-3">
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <Input placeholder="Benefit" value={form.benefit} onChange={(e) => setForm({ ...form, benefit: e.target.value })} />
          <Input placeholder="Required docs (comma separated)" value={form.requiredDocuments} onChange={(e) => setForm({ ...form, requiredDocuments: e.target.value })} />
          <textarea className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" rows={3}
            placeholder="Eligibility rules, one per line: e.g.&#10;income lte 100000&#10;age gte 18"
            value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} />
          <Button type="submit">Create scheme</Button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {schemes.map((s) => (
          <Card key={s._id}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{s.name}</h3>
              <Badge color={s.isActive ? 'green' : 'red'}>{s.isActive ? 'active' : 'inactive'}</Badge>
            </div>
            <p className="mt-1 text-sm text-gray-600">{s.description}</p>
            <ul className="mt-2 text-xs text-gray-500">{(s.eligibility || []).map((r, i) => <li key={i}>• {r.label}</li>)}</ul>
            {s.isActive && <button className="mt-2 text-sm text-red-600 hover:underline" onClick={() => deactivate(s)}>Deactivate</button>}
          </Card>
        ))}
      </div>
    </Layout>
  );
}
