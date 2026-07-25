import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, Badge, PageHeader, EmptyState, Loading, statusColor } from '../../components/ui.jsx';

export default function Schemes() {
  const [schemes, setSchemes] = useState(null);
  const [applied, setApplied] = useState({});
  const [msg, setMsg] = useState('');
  const [applying, setApplying] = useState(null);
  const [files, setFiles] = useState({});

  const load = () => {
    api.get('/citizen/schemes').then((r) => setSchemes(r.data));
    api.get('/citizen/applications').then((r) =>
      setApplied(Object.fromEntries(r.data.map((a) => [a.scheme?._id, a.status])))
    );
  };
  useEffect(() => { load(); }, []);

  const openApply = (s) => {
    setMsg('');
    setFiles({});
    if (!s.requiredDocuments?.length) return submit(s);
    setApplying(s._id);
  };

  const submit = async (s) => {
    setMsg('');
    const fd = new FormData();
    fd.append('schemeId', s._id);
    for (const type of s.requiredDocuments || []) if (files[type]) fd.append(type, files[type]);
    try {
      await api.post('/citizen/applications', fd);
      setMsg(`Applied to ${s.name}.`);
      setApplying(null);
      load();
    } catch (err) {
      const e = err.response?.data?.error;
      setMsg((e?.message || 'Failed to apply') + (e?.details?.missing ? `: ${e.details.missing.join(', ')}` : ''));
    }
  };

  return (
    <Layout>
      <PageHeader eyebrow="Benefits" title="Government Schemes" subtitle="See what you qualify for and apply in a few steps." />
      {msg && <p className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{msg}</p>}

      {!schemes ? <Loading /> : schemes.length === 0 ? (
        <EmptyState icon={<Icon name="layers" size={22} />} title="No active schemes" hint="Check back later — new schemes appear here as the Panchayat publishes them." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {schemes.map((s) => (
            <Card key={s._id} className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-brand-900">{s.name}</h3>
                {applied[s._id]
                  ? <Badge color={statusColor(applied[s._id])}>Applied · {applied[s._id].replace(/_/g, ' ')}</Badge>
                  : <Badge color={s.eligible ? 'green' : 'amber'}>{s.eligible ? 'Eligible' : 'Not eligible'}</Badge>}
              </div>
              <p className="mt-1 text-sm text-gray-600">{s.description}</p>
              {s.benefit && <p className="mt-2 text-sm text-brand-800"><span className="text-gray-400">Benefit:</span> {s.benefit}</p>}

              <ul className="mt-3 space-y-1 text-xs">
                {(s.reasons || []).map((r, i) => (
                  <li key={i} className={`flex items-center gap-1.5 ${r.pass ? 'text-brand-700' : 'text-red-500'}`}>
                    <Icon name="check" size={13} className={r.pass ? '' : 'opacity-40'} /> {r.label}
                  </li>
                ))}
              </ul>
              {s.requiredDocuments?.length > 0 && (
                <p className="mt-2 text-xs text-gray-400">Requires: {s.requiredDocuments.map((d) => d.replace(/_/g, ' ')).join(', ')}</p>
              )}

              <div className="mt-auto pt-3">
                {applying === s._id ? (
                  <div className="space-y-2 border-t border-line pt-3">
                    {(s.requiredDocuments || []).map((type) => (
                      <label key={type} className="block text-xs">
                        <span className="capitalize text-gray-600">{type.replace(/_/g, ' ')} {files[type] && <span className="text-brand-600">✓ selected</span>}</span>
                        <input type="file" accept="application/pdf,image/jpeg,image/png" className="mt-1 block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-brand-100 file:px-3 file:py-1 file:text-brand-700"
                          onChange={(e) => setFiles({ ...files, [type]: e.target.files[0] })} />
                      </label>
                    ))}
                    <div className="flex gap-2">
                      <Button onClick={() => submit(s)}><Icon name="check" size={16} /> Submit application</Button>
                      <button className="text-sm text-gray-500 hover:underline" onClick={() => setApplying(null)}>Cancel</button>
                    </div>
                  </div>
                ) : applied[s._id] ? (
                  <p className="flex items-center gap-1.5 text-sm text-brand-700"><Icon name="check" size={15} /> Submitted — track it under “My Applications”.</p>
                ) : (
                  <Button disabled={!s.eligible} onClick={() => openApply(s)}>Apply <Icon name="arrow" size={15} /></Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
