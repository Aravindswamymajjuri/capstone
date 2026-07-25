import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';

const CERT_DIR = process.env.VERCEL ? '/tmp/certificates' : path.resolve('uploads/certificates');

const TITLES = {
  income: 'INCOME CERTIFICATE',
  residence: 'RESIDENCE CERTIFICATE',
  birth: 'BIRTH CERTIFICATE',
};

// Renders a certificate PDF to disk, returns the stored path. Stores path, not blob.
export function renderCertificatePdf(cert, member) {
  fs.mkdirSync(CERT_DIR, { recursive: true });
  const filePath = path.join(CERT_DIR, `${cert.serial}.pdf`);
  const doc = new PDFDocument({ size: 'A4', margin: 60 });
  doc.pipe(fs.createWriteStream(filePath));

  // watermark
  doc.save().rotate(-45, { origin: [300, 400] })
    .fontSize(60).fillColor('#eeeeee').text('PANCHAYAT', 80, 380).restore();

  doc.fillColor('#000').fontSize(18).text('VILLAGE PANCHAYAT', { align: 'center' });
  doc.moveDown(0.3).fontSize(14).text(TITLES[cert.type] || 'CERTIFICATE', { align: 'center' });
  doc.moveDown(1).fontSize(10).fillColor('#555')
    .text(`Serial: ${cert.serial}`, { align: 'right' })
    .text(`Issued: ${new Date().toLocaleDateString('en-IN')}`, { align: 'right' });

  doc.moveDown(1.5).fillColor('#000').fontSize(12);
  const d = cert.data || {};
  const lines = [
    `This is to certify that ${d.name || member.name},`,
    `resident of ${d.address || [member.address?.line, member.address?.village].filter(Boolean).join(', ')},`,
  ];
  if (cert.type === 'income') lines.push(`has an annual income of Rs. ${d.income ?? member.income}.`);
  if (cert.type === 'birth') lines.push(`was born on ${new Date(d.dob || member.dob).toLocaleDateString('en-IN')}.`);
  if (cert.type === 'residence') lines.push(`is a permanent resident of this Panchayat.`);
  lines.forEach((l) => doc.text(l).moveDown(0.3));

  doc.moveDown(3).fontSize(11).text('_____________________', { align: 'right' })
    .text('Authorized Signatory', { align: 'right' });

  doc.end();
  return filePath;
}
