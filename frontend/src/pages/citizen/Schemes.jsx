import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card, Button, Badge, statusColor } from '../../components/ui.jsx';

export default function Schemes() {
  const [schemes, setSchemes] = useState([]);
  const [applied, setApplied] = useState({}); // { [schemeId]: status }
  const [msg, setMsg] = useState('');
  const [applying, setApplying] = useState(null); // scheme._id whose doc form is open
  const [files, setFiles] = useState({}); // { [docType]: File }

  const load = () => {
    api.get('/citizen/schemes').then((r) => setSchemes(r.data));
    // Map schemes the citizen already applied to -> their current status.
    api.get('/citizen/applications').then((r) =>
      setApplied(Object.fromEntries(r.data.map((a) => [a.scheme?._id, a.status])))
    );
  };
  useEffect(() => { load(); }, []);

  const openApply = (s) => {
    setMsg('');
    setFiles({});
    // No required docs -> apply immediately; otherwise reveal the upload form.
    if (!s.requiredDocuments?.length) return submit(s);
    setApplying(s._id);
  };

  const submit = async (s) => {
    setMsg('');
    const fd = new FormData();
    fd.append('schemeId', s._id);
    // Each file's field name is its document type — the backend reads f.fieldname.
    for (const type of s.requiredDocuments || []) {
      if (files[type]) fd.append(type, files[type]);
    }
    try {
      await api.post('/citizen/applications', fd);
      setMsg(`Applied to ${s.name}.`);
      setApplying(null);
      load(); // refresh so the card immediately shows "Applied"
    } catch (err) {
      const e = err.response?.data?.error;
      setMsg((e?.message || 'Failed to apply') + (e?.details?.missing ? `: ${e.details.missing.join(', ')}` : ''));
    }
  };

  return (
    <Layout>
      <PageHeader title="Government Schemes" />
      {msg && <p className="mb-3 text-sm text-brand-700">{msg}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {schemes.map((s) => (
          <Card key={s._id}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{s.name}</h3>
              {applied[s._id]
                ? <Badge color={statusColor(applied[s._id])}>Applied · {applied[s._id].replace(/_/g, ' ')}</Badge>
                : <Badge color={s.eligible ? 'green' : 'amber'}>{s.eligible ? 'Eligible' : 'Not eligible'}</Badge>}
            </div>
            <p className="mt-1 text-sm text-gray-600">{s.description}</p>
            {s.benefit && <p className="mt-1 text-sm"><b>Benefit:</b> {s.benefit}</p>}
            <ul className="mt-2 text-xs">
              {(s.reasons || []).map((r, i) => (
                <li key={i} className={r.pass ? 'text-brand-600' : 'text-red-500'}>{r.pass ? '✓' : '✗'} {r.label}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-gray-500">Required: {(s.requiredDocuments || []).join(', ') || '—'}</p>

            {applying === s._id ? (
              <div className="mt-3 space-y-2 border-t pt-3">
                {(s.requiredDocuments || []).map((type) => (
                  <label key={type} className="block text-xs">
                    <span className="capitalize text-gray-600">{type.replace(/_/g, ' ')} {files[type] && '✓'}</span>
                    <input
                      type="file"
                      accept="application/pdf,image/jpeg,image/png"
                      className="mt-1 block w-full text-xs"
                      onChange={(e) => setFiles({ ...files, [type]: e.target.files[0] })}
                    />
                  </label>
                ))}
                <div className="flex gap-2">
                  <Button onClick={() => submit(s)}>Submit application</Button>
                  <button className="text-sm text-gray-500 hover:underline" onClick={() => setApplying(null)}>Cancel</button>
                </div>
              </div>
            ) : applied[s._id] ? (
              <p className="mt-3 text-sm text-brand-700">✓ Application submitted — track it under “My Applications”.</p>
            ) : (
              <Button className="mt-3" disabled={!s.eligible} onClick={() => openApply(s)}>Apply</Button>
            )}
          </Card>
        ))}
        {schemes.length === 0 && <p className="text-gray-400">No active schemes.</p>}
      </div>
    </Layout>
  );
}
