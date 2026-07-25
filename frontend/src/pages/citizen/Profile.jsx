import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import { PageHeader, Card } from '../../components/ui.jsx';

export default function Profile() {
  const [member, setMember] = useState(null);
  const [certs, setCerts] = useState([]);

  useEffect(() => {
    api.get('/citizen/me').then((r) => setMember(r.data.member));
    api.get('/citizen/certificates').then((r) => setCerts(r.data));
  }, []);

  const download = async (c) => {
    const r = await api.get(`/citizen/certificates/${c._id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.serial}.pdf`;
    a.click();
  };

  return (
    <Layout>
      <PageHeader title="My Profile" />
      {!member ? (
        <Card><p className="text-gray-500">No member profile is linked to your account yet. Please contact Panchayat staff.</p></Card>
      ) : (
        <Card className="mb-6">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="text-gray-500">Name:</span> {member.name}</div>
            <div><span className="text-gray-500">DOB:</span> {new Date(member.dob).toLocaleDateString()}</div>
            <div><span className="text-gray-500">Village:</span> {member.address?.village}</div>
            <div><span className="text-gray-500">Pincode:</span> {member.address?.pincode}</div>
            <div><span className="text-gray-500">Income:</span> ₹{member.income}/yr</div>
          </div>
        </Card>
      )}

      <h2 className="mb-2 font-semibold">My Certificates</h2>
      <div className="space-y-2">
        {certs.map((c) => (
          <Card key={c._id}>
            <div className="flex items-center justify-between">
              <span className="capitalize">{c.type} · <span className="font-mono text-xs">{c.serial}</span></span>
              <button className="text-brand-700 hover:underline" onClick={() => download(c)}>Download PDF</button>
            </div>
          </Card>
        ))}
        {certs.length === 0 && <p className="text-gray-400">No certificates yet.</p>}
      </div>
    </Layout>
  );
}
