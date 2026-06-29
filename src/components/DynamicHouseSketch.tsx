import React from 'react';

type StepType = 'foundation' | 'walls' | 'floor' | 'roof' | 'summary';

interface Props {
  step: StepType;
  panjang: number;
  lebar: number;
  tinggiDinding?: number;
  atapPenutup?: string;
}

export default function DynamicHouseSketch({ step, panjang, lebar, tinggiDinding = 3, atapPenutup = 'genteng_metal' }: Props) {
  const SCALE = 30; // slightly smaller to fit
  const MARGIN = 40;

  const hDinding = tinggiDinding;
  const hRoof = 2; // roof height for house
  const overstek = 1;

  const cos30 = 0.866025;
  const sin30 = 0.5;

  const maxX = lebar + overstek;
  const maxZ = panjang + overstek;
  const maxY = hDinding + hRoof;
  
  const screenW = (lebar + panjang + 2 * overstek) * cos30 * SCALE + MARGIN * 2;
  const screenH = (maxY + (lebar + panjang + 2 * overstek) * sin30) * SCALE + MARGIN * 2;

  const originX = MARGIN + (lebar + overstek) * cos30 * SCALE;
  const originY = MARGIN + maxY * SCALE;

  const iso = (x: number, y: number, z: number) => ({
    x: originX + (z - x) * cos30 * SCALE,
    y: originY - y * SCALE + (x + z) * sin30 * SCALE
  });

  const poly = (...pts: {x:number, y:number}[]) => pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const showWalls = step === 'walls' || step === 'floor' || step === 'roof' || step === 'summary';
  const showFloor = step === 'floor' || step === 'roof' || step === 'summary';
  const showRoof = step === 'roof' || step === 'summary';
  
  // Cutaway: if step is 'floor', we hide the front walls so floor is visible
  const hideFrontWalls = step === 'floor' || step === 'foundation';

  // Colors
  const bataColor = "#e2e8f0"; // Plastered wall color (abu muda)
  const bataColorDark = "#cbd5e1"; // Plastered darker
  const foundationColor = "#94a3b8"; // Batu kali
  
  // Floor
  const floor = poly(iso(0,0,0), iso(lebar,0,0), iso(lebar,0,panjang), iso(0,0,panjang));
  
  // Foundation trenches (just slightly larger base)
  const fL = poly(iso(-0.2, -0.2, -0.2), iso(lebar+0.2, -0.2, -0.2), iso(lebar+0.2, 0, -0.2), iso(-0.2, 0, -0.2));
  const fR = poly(iso(-0.2, -0.2, -0.2), iso(-0.2, -0.2, panjang+0.2), iso(-0.2, 0, panjang+0.2), iso(-0.2, 0, -0.2));
  const fFL = poly(iso(lebar+0.2, -0.2, -0.2), iso(lebar+0.2, -0.2, panjang+0.2), iso(lebar+0.2, 0, panjang+0.2), iso(lebar+0.2, 0, -0.2));
  const fFR = poly(iso(-0.2, -0.2, panjang+0.2), iso(lebar+0.2, -0.2, panjang+0.2), iso(lebar+0.2, 0, panjang+0.2), iso(-0.2, 0, panjang+0.2));

  // Walls
  const blBata = poly(iso(0,0,0), iso(lebar,0,0), iso(lebar,hDinding,0), iso(0,hDinding,0));
  const brBata = poly(iso(0,0,0), iso(0,0,panjang), iso(0,hDinding,panjang), iso(0,hDinding,0));
  const flBata = poly(iso(lebar,0,0), iso(lebar,0,panjang), iso(lebar,hDinding,panjang), iso(lebar,hDinding,0));
  const frBata = poly(iso(0,0,panjang), iso(lebar,0,panjang), iso(lebar,hDinding,panjang), iso(0,hDinding,panjang));

  // Roof
  const ridgeZ1 = -overstek;
  const ridgeZ2 = panjang + overstek;
  const rl1 = iso(lebar/2, hDinding+hRoof, ridgeZ1);
  const rl2 = iso(lebar/2, hDinding+hRoof, ridgeZ2);
  const rl3 = iso(lebar+overstek, hDinding, ridgeZ2);
  const rl4 = iso(lebar+overstek, hDinding, ridgeZ1);
  const leftRoof = poly(rl1, rl2, rl3, rl4);

  const rr1 = iso(-overstek, hDinding, ridgeZ1);
  const rr2 = iso(-overstek, hDinding, ridgeZ2);
  const rr3 = iso(lebar/2, hDinding+hRoof, ridgeZ2);
  const rr4 = iso(lebar/2, hDinding+hRoof, ridgeZ1);
  const rightRoof = poly(rr1, rr2, rr3, rr4);

  const frontGable = poly(iso(0, hDinding, panjang), iso(lebar, hDinding, panjang), iso(lebar/2, hDinding+hRoof, panjang));
  const backGable = poly(iso(0, hDinding, 0), iso(lebar, hDinding, 0), iso(lebar/2, hDinding+hRoof, 0));

  let roofColor1 = "#ef4444";
  let roofColor2 = "#dc2626";
  if (atapPenutup === 'genteng_beton') { roofColor1 = "#475569"; roofColor2 = "#334155"; }
  if (atapPenutup === 'seng' || atapPenutup === 'spandek' || atapPenutup === 'asbes') { roofColor1 = "#94a3b8"; roofColor2 = "#64748b"; }

  // Draw columns
  const drawColumn = (x:number, z:number) => {
    const p1 = iso(x, 0, z);
    const p2 = iso(x, hDinding, z);
    return <line key={`${x}-${z}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#94a3b8" strokeWidth="4" strokeLinecap="square" />;
  };

  return (
    <svg viewBox={`0 0 ${screenW} ${screenH}`} className="w-full h-48 md:h-64 object-contain mx-auto mix-blend-multiply" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id="floorTile" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="skewY(30) scale(1.5)">
          <rect width="10" height="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.5"/>
        </pattern>
        <pattern id="brickIsoL" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="skewY(30) scale(1.5)">
          <rect width="10" height="10" fill={bataColorDark} opacity="0.9"/>
          <path d="M0 5h10M5 0v5M0 5v5" stroke="#f1f5f9" strokeWidth="0.5"/>
        </pattern>
        <pattern id="brickIsoR" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="skewY(-30) scale(1.5)">
          <rect width="10" height="10" fill={bataColor} opacity="0.9"/>
          <path d="M0 5h10M5 0v5M0 5v5" stroke="#f1f5f9" strokeWidth="0.5"/>
        </pattern>
        <pattern id="roofIsoL" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="skewY(30) rotate(90)">
          <path d="M 0 0 L 0 6" stroke="rgba(0,0,0,0.1)" strokeWidth="1" />
        </pattern>
        <pattern id="roofIsoR" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="skewY(-30) rotate(90)">
          <path d="M 0 0 L 0 6" stroke="rgba(0,0,0,0.1)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Ground plane */}
      <polygon points={floor} fill={showFloor ? "url(#floorTile)" : "#e2e8f0"} stroke="#cbd5e1" strokeWidth="1" />

      {/* Foundation Base */}
      <polygon points={fL} fill={foundationColor} stroke="#64748b" strokeWidth="0.5" />
      <polygon points={fR} fill={foundationColor} stroke="#64748b" strokeWidth="0.5" />
      <polygon points={fFL} fill="#cbd5e1" stroke="#64748b" strokeWidth="0.5" />
      <polygon points={fFR} fill="#cbd5e1" stroke="#64748b" strokeWidth="0.5" />

      {/* Back Walls */}
      {showWalls && (
        <>
          <polygon points={blBata} fill="url(#brickIsoL)" stroke="#94a3b8" strokeWidth="0.5" opacity={0.6} />
          <polygon points={brBata} fill="url(#brickIsoR)" stroke="#94a3b8" strokeWidth="0.5" opacity={0.6} />
          <polygon points={backGable} fill="url(#brickIsoL)" stroke="#94a3b8" strokeWidth="0.5" opacity={0.6} />
          {/* Back columns */}
          {drawColumn(0, 0)}
          {drawColumn(lebar, 0)}
          {drawColumn(0, panjang)}
        </>
      )}

      {/* Front Walls */}
      {showWalls && !hideFrontWalls && (
        <>
          <polygon points={flBata} fill="url(#brickIsoL)" stroke="#94a3b8" strokeWidth="0.5" />
          <polygon points={frBata} fill="url(#brickIsoR)" stroke="#94a3b8" strokeWidth="0.5" />
          <polygon points={frontGable} fill="url(#brickIsoR)" stroke="#94a3b8" strokeWidth="0.5" />
          {/* Front column */}
          {drawColumn(lebar, panjang)}
        </>
      )}

      {/* Roof */}
      {showRoof && (
        <>
          <polygon points={leftRoof} fill={roofColor1} stroke="rgba(0,0,0,0.3)" strokeWidth="1" />
          <polygon points={leftRoof} fill="url(#roofIsoL)" />
          <polygon points={rightRoof} fill={roofColor2} stroke="rgba(0,0,0,0.3)" strokeWidth="1" />
          <polygon points={rightRoof} fill="url(#roofIsoR)" />
          <line x1={rl1.x} y1={rl1.y} x2={rl2.x} y2={rl2.y} stroke="rgba(0,0,0,0.4)" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      
      {/* Step Indicator */}
      <text x={10} y={20} fontSize="12" fontWeight="bold" fill="#0f172a" style={{ textTransform: 'uppercase' }}>{step}</text>
    </svg>
  );
}
