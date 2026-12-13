function reduce22(n) {
  let v = Math.abs(Math.round(Number(n) || 0));
  while (v > 22) {
    v = String(v).split('').reduce((a, b) => a + Number(b), 0);
  }
  return v === 0 ? 22 : v;
}

export default function MatrixOctagramSvg({ dateStr = '1993-04-23' }) {
  const [y = 1993, m = 4, d = 23] = (dateStr || '1993-04-23').split('-').map(Number);

  const a = reduce22(d);
  const b = reduce22(m);
  const c = reduce22(String(y).split('').reduce((s, ch) => s + Number(ch), 0));
  const dNode = reduce22(a + b + c);
  const center = reduce22(a + b + c + dNode);

  const tl = reduce22(a + b);
  const tr = reduce22(b + c);
  const br = reduce22(c + dNode);
  const bl = reduce22(dNode + a);

  const nodes = [
    { x: 60, y: 150, val: a, color: '#a78bfa', label: 'День' },
    { x: 150, y: 60, val: b, color: '#38bdf8', label: 'Месяц' },
    { x: 240, y: 150, val: c, color: '#f472b6', label: 'Год' },
    { x: 150, y: 240, val: dNode, color: '#fbbf24', label: 'Карма' },
    { x: 86, y: 86, val: tl, color: '#cbd5e1', small: true },
    { x: 214, y: 86, val: tr, color: '#cbd5e1', small: true },
    { x: 214, y: 214, val: br, color: '#cbd5e1', small: true },
    { x: 86, y: 214, val: bl, color: '#cbd5e1', small: true },
  ];

  return (
    <section style={{ background: 'radial-gradient(circle, rgba(22,18,36,0.92) 0%, #090710 100%)', border: '1px solid rgba(226,194,117,0.3)', borderRadius: '16px', padding: '12px', marginBottom: '12px' }}>
      <svg viewBox="0 0 300 300" style={{ width: '100%', maxWidth: '290px', margin: '0 auto', display: 'block' }}>
        <circle cx="150" cy="150" r="108" fill="none" stroke="rgba(226,194,117,0.22)" strokeWidth="1.5" strokeDasharray="4 4" />
        <polygon points="150,60 240,150 150,240 60,150" fill="rgba(168,85,247,0.08)" stroke="#a78bfa" strokeWidth="1.6" />
        <polygon points="86,86 214,86 214,214 86,214" fill="rgba(226,194,117,0.06)" stroke="#ffe066" strokeWidth="1.6" />
        <line x1="60" y1="150" x2="240" y2="150" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
        <line x1="150" y1="60" x2="150" y2="240" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
        <line x1="86" y1="86" x2="214" y2="214" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        <line x1="214" y1="86" x2="86" y2="214" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />

        {nodes.map((n, i) => (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r={n.small ? 15 : 20} fill="#0d0a14" stroke={n.color} strokeWidth="2" />
            <text x={n.x} y={n.y + 4} fill={n.color} fontSize={n.small ? '11' : '13'} fontWeight="bold" textAnchor="middle">
              {n.val}
            </text>
          </g>
        ))}

        <circle cx="150" cy="150" r="25" fill="#161224" stroke="#ffe066" strokeWidth="2.5" />
        <text x="150" y="155" fill="#ffe066" fontSize="15" fontWeight="bold" textAnchor="middle">
          {center}
        </text>
      </svg>
    </section>
  );
}
