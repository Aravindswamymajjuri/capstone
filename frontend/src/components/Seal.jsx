// Official seal with a banyan tree at its centre — the tree village councils
// (panchayats) historically convened under, now the digital stamp on every record.
export default function Seal({ size = 96, className = '' }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} role="img" aria-label="Gram Panchayat digital seal">
      <defs>
        <path id="sealTop" d="M 100,100 m -74,0 a 74,74 0 1 1 148,0" fill="none" />
        <path id="sealBot" d="M 100,100 m 72,0 a 72,72 0 1 1 -144,0" fill="none" />
      </defs>

      {/* rings */}
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />

      {/* curved legend */}
      <text fill="currentColor" fontFamily="Fraunces, serif" fontSize="15" fontWeight="600" letterSpacing="3">
        <textPath href="#sealTop" startOffset="50%" textAnchor="middle">GRAM  PANCHAYAT</textPath>
      </text>
      <text fill="currentColor" fontFamily="Fraunces, serif" fontSize="13" fontWeight="500" letterSpacing="4">
        <textPath href="#sealBot" startOffset="50%" textAnchor="middle">•  DIGITAL  SEVA  •</textPath>
      </text>

      {/* banyan tree */}
      <g stroke="currentColor" fill="none" strokeWidth="3" strokeLinecap="round">
        <path d="M100 138 V96" />
        {/* aerial/prop roots — the banyan's signature */}
        <path d="M86 138 V108 M114 138 V108 M78 138 V116 M122 138 V116" strokeWidth="2.4" />
        <path d="M100 104 q-16 -6 -24 4 M100 104 q16 -6 24 4" strokeWidth="2.4" />
      </g>
      <g fill="currentColor">
        <circle cx="100" cy="80" r="20" />
        <circle cx="76" cy="92" r="15" />
        <circle cx="124" cy="92" r="15" />
        <circle cx="86" cy="72" r="13" />
        <circle cx="114" cy="72" r="13" />
      </g>
      <line x1="52" y1="150" x2="148" y2="150" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
