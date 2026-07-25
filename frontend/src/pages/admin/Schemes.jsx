import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Input, Textarea, Field, Badge, PageHeader, SectionTitle, EmptyState, Loading } from '../../components/ui.jsx';
import { useFeedback } from '../../components/feedback.jsx';

const blank = { name: '', description: '', benefit: '', requiredDocuments: '', eligibility: '' };

export default function Schemes() {
  const { toast } = useFeedback();
  const [schemes, setSchemes] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');

  const load = () => api.get('/admin/schemes').then((r) => setSchemes(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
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
      toast('Scheme published.');
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed');
    }
  };

  const deactivate = async (s) => { await api.delete(`/admin/schemes/${s._id}`); toast('Scheme deactivated.'); load(); };

  return (
    <Layout>
      <PageHeader eyebrow="Programmes" title="Scheme Management" subtitle="Publish government schemes with eligibility rules citizens are checked against automatically." />

      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <Card className="h-fit">
          <SectionTitle className="mb-4">New scheme</SectionTitle>
          <form onSubmit={create} className="space-y-3">
            <Field label="Scheme name"><Input placeholder="e.g. Low Income Housing Grant" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
            <Field label="Description"><Textarea rows={2} placeholder="What the scheme provides" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></Field>
            <Field label="Benefit"><Input placeholder="e.g. Up to ₹1,20,000 grant" value={form.benefit} onChange={(e) => setForm({ ...form, benefit: e.target.value })} /></Field>
            <Field label="Required documents"><Input placeholder="Comma separated: aadhar, income_proof" value={form.requiredDocuments} onChange={(e) => setForm({ ...form, requiredDocuments: e.target.value })} /></Field>
            <Field label="Eligibility rules">
              <Textarea rows={3} placeholder={'One per line:\nincome lte 100000\nage gte 18'} value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} />
              <span className="mt-1 block text-xs text-gray-400">Format: <code className="text-brand-700">field op value</code> — ops: lte, gte, eq, in</span>
            </Field>
            {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full"><Icon name="plus" size={16} /> Create scheme</Button>
          </form>
        </Card>

        <div>
          <SectionTitle className="mb-3">Published schemes</SectionTitle>
          {!schemes ? <Loading /> : schemes.length === 0 ? (
            <EmptyState icon={<Icon name="layers" size={22} />} title="No schemes yet" hint="Create your first scheme using the form on the left." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {schemes.map((s) => (
                <Card key={s._id} className={s.isActive ? '' : 'opacity-60'}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-semibold text-brand-900">{s.name}</h3>
                    <Badge color={s.isActive ? 'green' : 'gray'}>{s.isActive ? 'active' : 'inactive'}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{s.description}</p>
                  {s.benefit && <p className="mt-2 text-sm text-brand-800"><span className="text-gray-400">Benefit:</span> {s.benefit}</p>}
                  {s.eligibility?.length > 0 && (
                    <ul className="mt-3 space-y-1 border-t border-line pt-3 text-xs text-gray-500">
                      {s.eligibility.map((r, i) => <li key={i} className="flex gap-1.5"><Icon name="check" size={13} className="mt-0.5 text-brand-400" />{r.label}</li>)}
                    </ul>
                  )}
                  {s.isActive && <button className="mt-3 text-sm text-red-600 hover:underline" onClick={() => deactivate(s)}>Deactivate</button>}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
