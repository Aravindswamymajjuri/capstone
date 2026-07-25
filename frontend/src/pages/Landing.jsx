import { Link } from 'react-router-dom';
import Seal from '../components/Seal.jsx';

const ROLES = [
  {
    title: 'For Citizens',
    line: 'Your village office, in your pocket.',
    items: ['Check which schemes you qualify for', 'Apply and upload documents online', 'Track your application status live', 'Download certificates as PDF'],
  },
  {
    title: 'For Staff',
    line: 'Serve residents without the paperwork.',
    items: ['Register and update member records', 'Verify documents and applications', 'Issue income, residence & birth certificates', 'Forward cases to the administrator'],
  },
  {
    title: 'For Administrators',
    line: 'Oversight of the whole Panchayat.',
    items: ['Approve or reject applications', 'Manage schemes and eligibility rules', 'View reports and the full audit trail', 'Manage staff and citizen accounts'],
  },
];

// A real, ordered flow — numbering is earned here.
const FLOW = [
  ['Apply', 'A resident applies for a scheme and attaches the required documents.'],
  ['Verify', 'Staff review the documents and move the case forward.'],
  ['Approve', 'The administrator approves, with remarks recorded in the audit log.'],
  ['Certify', 'A signed certificate is generated and ready to download.'],
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <Seal size={32} className="text-brand-700" />
            <div className="leading-tight">
              <div className="font-display text-lg font-semibold text-brand-900">GramSeva</div>
              <div className="text-[10px] uppercase tracking-widest text-gray-400">Panchayat Digital</div>
            </div>
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <a href="#services" className="hidden text-gray-600 hover:text-brand-800 sm:inline">Services</a>
            <a href="#how" className="hidden text-gray-600 hover:text-brand-800 sm:inline">How it works</a>
            <Link to="/login" className="rounded-lg bg-brand-700 px-4 py-2 font-medium text-white hover:bg-brand-800">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[1.15fr_0.85fr] md:py-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-700">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" /> A RURAL-IT-Hub initiative
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.08] text-brand-900 sm:text-5xl md:text-6xl">
              The Panchayat office,{' '}
              <span className="box-decoration-clone bg-gradient-to-b from-transparent from-[78%] to-accent-300/70 to-[78%] px-0.5">
                now open online
              </span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">
              Certificates, schemes, and village records — for every resident, every staff member, and the administrator.
              No queues, no lost files. Just the office of record, digitised.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className="rounded-lg bg-brand-700 px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-brand-800">
                Enter as a citizen
              </Link>
              <Link to="/login" className="rounded-lg border border-brand-700 px-6 py-3 font-medium text-brand-800 transition-colors hover:bg-brand-50">
                Staff &amp; admin sign in
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-sm text-gray-500">
              <span><strong className="font-display text-brand-800">3</strong> certificate types</span>
              <span><strong className="font-display text-brand-800">Live</strong> application tracking</span>
              <span><strong className="font-display text-brand-800">Audited</strong> every approval</span>
            </div>
          </div>

          {/* Signature: the stamped seal */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 -z-10 scale-110 rounded-full bg-brand-100/60 blur-2xl" />
              <div className="rotate-[-6deg]">
                <Seal size={280} className="text-brand-700 drop-shadow-sm" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-600">Who it's for</p>
          <h2 className="mt-2 max-w-2xl font-display text-3xl font-semibold text-brand-900">One platform, three doors into the same records.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ROLES.map((r) => (
              <div key={r.title} className="flex flex-col rounded-2xl border border-line bg-paper p-6">
                <h3 className="font-display text-xl font-semibold text-brand-900">{r.title}</h3>
                <p className="mt-1 text-sm text-accent-700">{r.line}</p>
                <ul className="mt-5 space-y-2.5 text-sm text-gray-700">
                  {r.items.map((i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works — a genuine sequence */}
      <section id="how" className="bg-brand-900 text-brand-50">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-400">How a scheme reaches a resident</p>
          <h2 className="mt-2 max-w-2xl font-display text-3xl font-semibold">Four steps, fully tracked from apply to certificate.</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FLOW.map(([title, desc], i) => (
              <div key={title} className="relative">
                <div className="font-display text-5xl font-semibold text-accent-400/70">{String(i + 1).padStart(2, '0')}</div>
                <div className="mt-3 h-px w-full bg-brand-700" />
                <h3 className="mt-3 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-200">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-16 text-center">
          <Seal size={64} className="text-brand-700" />
          <h2 className="max-w-2xl font-display text-3xl font-semibold text-brand-900">
            Your certificate is a click away.
          </h2>
          <p className="max-w-lg text-gray-600">Sign in with your account, or use a demo login to explore every role.</p>
          <Link to="/login" className="rounded-lg bg-brand-700 px-7 py-3 font-medium text-white hover:bg-brand-800">
            Get started
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-gray-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <Seal size={22} className="text-brand-700" />
            <span className="font-display font-semibold text-brand-800">GramSeva</span>
          </div>
          <p>© {new Date().getFullYear()} Gram Panchayat · A RURAL-IT-Hub initiative</p>
        </div>
      </footer>
    </div>
  );
}
