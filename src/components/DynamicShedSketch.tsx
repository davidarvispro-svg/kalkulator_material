import React from 'react';

interface Props {
  panjang: number;
  lebar: number;
  tinggiTiang: number;
  tinggiBataBawah: number;
  jarakTiang: number;
  atap: string;
  tiang: string;
}

export default function DynamicShedSketch({ panjang, lebar, tinggiTiang, tinggiBataBawah, jarakTiang, atap, tiang }: Props) {
  const SCALE = 35; // slightly smaller to fit 3D
  const MARGIN = 40;

  // Real world constants
  const hTiang = tinggiTiang;
  const hBata = Math.min(tinggiBataBawah, tinggiTiang);
  const hKawat = hTiang;
  const hRoof = 1.2; // 1.2m height for gable roof
  const overstek = 0.5;

  const cos30 = 0.866025;
  const sin30 = 0.5;

  // Calculate SVG Dimensions
  // X: 0 to lebar, Z: 0 to panjang, Y: 0 to hTiang+hRoof
  const maxX = lebar + overstek;
  const maxZ = panjang + overstek;
  const maxY = hTiang + hRoof;
  
  // Width bounds
  // Leftmost is X = max, Z = -overstek (roughly)
  const screenW = (lebar + panjang + 2 * overstek) * cos30 * SCALE + MARGIN * 2;
  const screenH = (maxY + (lebar + panjang + 2 * overstek) * sin30) * SCALE + MARGIN * 2;

  const originX = MARGIN + (lebar + overstek) * cos30 * SCALE;
  const originY = MARGIN + maxY * SCALE;

  const iso = (x: number, y: number, z: number) => {
    return {
      x: originX + (z - x) * cos30 * SCALE,
      y: originY - y * SCALE + (x + z) * sin30 * SCALE
    };
  };

  const poly = (...pts: {x:number, y:number}[]) => pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  // Colors
  const bataColor = "#dc2626";
  const bataColorDark = "#b91c1c";
  const kawatColor = "rgba(241, 245, 249, 0.6)";
  const kawatColorDark = "rgba(226, 232, 240, 0.7)";
  const kawatStroke = "#94a3b8";

  let pillarW = 2.5;
  let pillarColor = "#475569";
  if (tiang === 'baja_ringan') { pillarW = 3; pillarColor = "#94a3b8"; }
  if (tiang === 'bambu') { pillarW = 4; pillarColor = "#d97706"; }
  if (tiang === 'kayu') { pillarW = 4; pillarColor = "#78350f"; }

  let roofColor1 = "#cbd5e1";
  let roofColor2 = "#94a3b8";
  let roofStroke = "#64748b";
  if (atap === 'seng') { roofColor1 = "#e2e8f0"; roofColor2 = "#cbd5e1"; }
  else if (atap === 'asbes') { roofColor1 = "#94a3b8"; roofColor2 = "#64748b"; roofStroke="#475569"; }
  else if (atap === 'galvalum') { roofColor1 = "#f1f5f9"; roofColor2 = "#e2e8f0"; }

  // Draw pillars along a line
  const renderPillars = (isXAxis: boolean, fixedCoord: number, length: number) => {
    const num = Math.ceil(length / jarakTiang) + 1;
    const dist = length / (num - 1);
    const elements = [];
    for (let i = 0; i < num; i++) {
      const coord = i * dist;
      const x = isXAxis ? coord : fixedCoord;
      const z = isXAxis ? fixedCoord : coord;
      const pTop = iso(x, hTiang, z);
      const pBot = iso(x, 0, z);
      elements.push(
        <line key={`p-${isXAxis}-${i}`} x1={pBot.x} y1={pBot.y} x2={pTop.x} y2={pTop.y} stroke={pillarColor} strokeWidth={pillarW} strokeLinecap="round" />
      );
    }
    return elements;
  };

  // Wall faces
  // Back-Left (Z=0, X from 0 to lebar) -> Faces Right-Down
  const blBata = poly(iso(0,0,0), iso(lebar,0,0), iso(lebar,hBata,0), iso(0,hBata,0));
  const blKawat = poly(iso(0,hBata,0), iso(lebar,hBata,0), iso(lebar,hKawat,0), iso(0,hKawat,0));
  
  // Back-Right (X=0, Z from 0 to panjang) -> Faces Left-Down
  const brBata = poly(iso(0,0,0), iso(0,0,panjang), iso(0,hBata,panjang), iso(0,hBata,0));
  const brKawat = poly(iso(0,hBata,0), iso(0,0,panjang), iso(0,hKawat,panjang), iso(0,hKawat,0)); // fixed typo in poly for kawat below
  const brKawatCorrected = poly(iso(0,hBata,0), iso(0,hBata,panjang), iso(0,hKawat,panjang), iso(0,hKawat,0));

  // Front-Left (X=lebar, Z from 0 to panjang) -> Faces Left-Down (Visible!)
  const flBata = poly(iso(lebar,0,0), iso(lebar,0,panjang), iso(lebar,hBata,panjang), iso(lebar,hBata,0));
  const flKawat = poly(iso(lebar,hBata,0), iso(lebar,hBata,panjang), iso(lebar,hKawat,panjang), iso(lebar,hKawat,0));

  // Front-Right (Z=panjang, X from 0 to lebar) -> Faces Right-Down (Visible!)
  const frBata = poly(iso(0,0,panjang), iso(lebar,0,panjang), iso(lebar,hBata,panjang), iso(0,hBata,panjang));
  const frKawat = poly(iso(0,hBata,panjang), iso(lebar,hBata,panjang), iso(lebar,hKawat,panjang), iso(0,hKawat,panjang));

  // Floor
  const floor = poly(iso(0,0,0), iso(lebar,0,0), iso(lebar,0,panjang), iso(0,0,panjang));

  // Roof
  // Ridge is at X = lebar/2, Z from -overstek to panjang+overstek
  const ridgeZ1 = -overstek;
  const ridgeZ2 = panjang + overstek;
  
  // Left Roof Face (X from lebar/2 to lebar+overstek)
  const rl1 = iso(lebar/2, hTiang+hRoof, ridgeZ1);
  const rl2 = iso(lebar/2, hTiang+hRoof, ridgeZ2);
  const rl3 = iso(lebar+overstek, hTiang, ridgeZ2);
  const rl4 = iso(lebar+overstek, hTiang, ridgeZ1);
  const leftRoof = poly(rl1, rl2, rl3, rl4);

  // Right Roof Face (X from -overstek to lebar/2)
  const rr1 = iso(-overstek, hTiang, ridgeZ1);
  const rr2 = iso(-overstek, hTiang, ridgeZ2);
  const rr3 = iso(lebar/2, hTiang+hRoof, ridgeZ2);
  const rr4 = iso(lebar/2, hTiang+hRoof, ridgeZ1);
  const rightRoof = poly(rr1, rr2, rr3, rr4);

  // Front Gable Triangle (Z=panjang)
  const frontGable = poly(iso(0, hTiang, panjang), iso(lebar, hTiang, panjang), iso(lebar/2, hTiang+hRoof, panjang));
  // Back Gable Triangle (Z=0)
  const backGable = poly(iso(0, hTiang, 0), iso(lebar, hTiang, 0), iso(lebar/2, hTiang+hRoof, 0));

  return (
    <svg viewBox={`0 0 ${screenW} ${screenH}`} className="w-full max-w-xl h-auto mx-auto rounded-lg shadow-sm border border-slate-200 bg-slate-50" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id="brickIsoL" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="skewY(30) scale(1.5)">
          <rect width="10" height="10" fill={bataColorDark} opacity="0.9"/>
          <path d="M0 5h10M5 0v5M0 5v5" stroke="#f8fafc" strokeWidth="0.5"/>
        </pattern>
        <pattern id="brickIsoR" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="skewY(-30) scale(1.5)">
          <rect width="10" height="10" fill={bataColor} opacity="0.9"/>
          <path d="M0 5h10M5 0v5M0 5v5" stroke="#f8fafc" strokeWidth="0.5"/>
        </pattern>
        
        <pattern id="wiremeshIso" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M 0 0 L 6 6 M 6 0 L 0 6" stroke={kawatStroke} strokeWidth="0.5" />
        </pattern>
        <pattern id="roofIsoL" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="skewY(30) rotate(90)">
          <path d="M 0 0 L 0 8" stroke={roofStroke} strokeWidth="1" />
        </pattern>
        <pattern id="roofIsoR" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="skewY(-30) rotate(90)">
          <path d="M 0 0 L 0 8" stroke={roofStroke} strokeWidth="1" />
        </pattern>
      </defs>

      {/* 1. Floor */}
      <polygon points={floor} fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />
      
      {/* 2. Back Walls & Pillars */}
      {/* Back-Left (Z=0) */}
      <polygon points={blBata} fill={bataColorDark} opacity="0.5" />
      <polygon points={blKawat} fill={kawatColorDark} opacity="0.2" />
      {/* Back-Right (X=0) */}
      <polygon points={brBata} fill={bataColor} opacity="0.5" />
      <polygon points={brKawatCorrected} fill={kawatColor} opacity="0.2" />
      
      {renderPillars(true, 0, lebar)}  {/* Z=0 */}
      {renderPillars(false, 0, panjang)} {/* X=0 */}
      
      {/* Back Gable */}
      <polygon points={backGable} fill={bataColorDark} opacity="0.5" />

      {/* 3. Front Walls & Pillars */}
      {/* Front-Left (X=lebar) - Faces Left-Down */}
      {hBata > 0 && <polygon points={flBata} fill="url(#brickIsoL)" stroke="#991b1b" strokeWidth="0.5" />}
      {hKawat > 0 && <polygon points={flKawat} fill={kawatColorDark} stroke={kawatStroke} strokeWidth="0.5" />}
      {hKawat > 0 && <polygon points={flKawat} fill="url(#wiremeshIso)" />}
      
      {/* Front-Right (Z=panjang) - Faces Right-Down */}
      {hBata > 0 && <polygon points={frBata} fill="url(#brickIsoR)" stroke="#991b1b" strokeWidth="0.5" />}
      {hKawat > 0 && <polygon points={frKawat} fill={kawatColor} stroke={kawatStroke} strokeWidth="0.5" />}
      {hKawat > 0 && <polygon points={frKawat} fill="url(#wiremeshIso)" />}

      {renderPillars(false, lebar, panjang)} {/* X=lebar */}
      {renderPillars(true, panjang, lebar)}  {/* Z=panjang */}

      {/* Front Gable */}
      <polygon points={frontGable} fill="url(#brickIsoR)" stroke="#991b1b" strokeWidth="0.5" />

      {/* 4. Roof */}
      <polygon points={leftRoof} fill={roofColor1} stroke={roofStroke} strokeWidth="1" />
      <polygon points={leftRoof} fill="url(#roofIsoL)" opacity="0.4" />
      
      <polygon points={rightRoof} fill={roofColor2} stroke={roofStroke} strokeWidth="1" />
      <polygon points={rightRoof} fill="url(#roofIsoR)" opacity="0.4" />

      {/* Ridge Line */}
      <line x1={rl1.x} y1={rl1.y} x2={rl2.x} y2={rl2.y} stroke="#334155" strokeWidth="2" strokeLinecap="round" />

      {/* Labels */}
      <rect x={10} y={10} width="220" height="70" rx="4" fill="#ffffff" opacity="0.9" stroke="#cbd5e1" strokeWidth="1" />
      <text x={20} y={30} fontSize="12" fontWeight="bold" fill="#0f172a">Sketsa Isometrik 3D</text>
      <text x={20} y={48} fontSize="10" fill="#64748b">Dimensi: {panjang}m x {lebar}m x {tinggiTiang}m</text>
      <text x={20} y={62} fontSize="10" fill="#64748b">Bata: {tinggiBataBawah}m | Atap: {atap.toUpperCase()}</text>
      <text x={20} y={76} fontSize="10" fill="#64748b">Rangka: {tiang.replace('_', ' ').toUpperCase()}</text>
    </svg>
  );
}
