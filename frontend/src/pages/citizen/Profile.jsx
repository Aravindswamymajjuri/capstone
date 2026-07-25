import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Layout from '../../components/Layout.jsx';
import Icon from '../../components/Icon.jsx';
import { Card, Button, PageHeader, SectionTitle, EmptyState, Loading } from '../../components/ui.jsx';

const Detail = ({ label, value }) => (
  <div className="rounded-lg bg-paper px-3 py-2">
    <div className="text-xs uppercase tracking-wide text-gray-400">{label}</div>
    <div className="text-sm font-medium text-brand-900">{value}</div>
  </div>
);

export default function Profile() {
  const [member, setMember] = useState(undefined); // undefined = loading, null = none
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
      <PageHeader eyebrow="Your record" title="My Profile" subtitle="Your details on file with the Panchayat, and your certificates." />

      {member === undefined ? <Loading /> : !member ? (
        <EmptyState icon={<Icon name="user" size={22} />} title="No profile linked yet"
          hint="Visit the Panchayat office — staff will register your details and link them to this account." />
      ) : (
        <Card className="mb-8">
          <SectionTitle className="mb-4">{member.name}</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Detail label="Date of birth" value={new Date(member.dob).toLocaleDateString()} />
            <Detail label="Village" value={member.address?.village} />
            <Detail label="Pincode" value={member.address?.pincode} />
            <Detail label="Annual income" value={`₹${member.income}/yr`} />
            {member.phone && <Detail label="Phone" value={member.phone} />}
          </div>
        </Card>
      )}

      <SectionTitle className="mb-3">My Certificates</SectionTitle>
      {certs.length === 0 ? (
        <EmptyState icon={<Icon name="award" size={22} />} title="No certificates yet" hint="Certificates issued to you by Panchayat staff will appear here to download." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {certs.map((c) => (
            <Card key={c._id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-100 text-brand-700"><Icon name="award" size={18} /></span>
                <div>
                  <div className="font-medium capitalize text-brand-900">{c.type} certificate</div>
                  <div className="font-mono text-xs text-gray-400">{c.serial}</div>
                </div>
              </div>
              <Button variant="ghost" onClick={() => download(c)}><Icon name="download" size={16} /> PDF</Button>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
