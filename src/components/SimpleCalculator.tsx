'use client';

import React, { useState, useMemo } from 'react';
import pricingData from '@/data/pricing.json';
import DynamicShedSketch from './DynamicShedSketch';
import { generateRABShedPDF } from '@/utils/pdfGenerator';

type MaterialTiang = 'baja_ringan' | 'kayu' | 'bambu';
type MaterialAtap = 'seng' | 'galvalum' | 'asbes';
type Lantai = 'tanah' | 'rabat_beton';

export default function SimpleCalculator() {
  const [dimensi, setDimensi] = useState({ panjang: 6, lebar: 4, tinggiTiang: 3 });
  const [spesifikasi, setSpesifikasi] = useState({
    jarakTiang: 2,
    tiang: 'baja_ringan' as MaterialTiang,
    atap: 'seng' as MaterialAtap,
    lantai: 'tanah' as Lantai,
    tinggiBataBawah: 1
  });

  const [tenagaKerja, setTenagaKerja] = useState({
    jumlahTukang: 2,
    upahPerHari: 150000
  });

  const [pricing, setPricing] = useState(pricingData);

  const hitungan = useMemo(() => {
    // 1. Perhitungan Jumlah Tiang & Umpak
    const keliling = 2 * (dimensi.panjang + dimensi.lebar);
    const luas = dimensi.panjang * dimensi.lebar;
    const jumlahTitikTiang = Math.ceil(keliling / spesifikasi.jarakTiang);

    // Pondasi Umpak (Asumsi 1 sak semen bisa untuk 4 umpak, pasir secukupnya)
    const kebSemenUmpak = Math.ceil(jumlahTitikTiang / 4);
    const kebPasirUmpak = jumlahTitikTiang * 0.05; // 0.05m3 per umpak
    const biayaUmpak = (kebSemenUmpak * pricing.semen) + (kebPasirUmpak * pricing.pasir);

    // 2. Tiang Kolom Rangka Utama
    let hargaTiangPerMeter = 0;
    if (spesifikasi.tiang === 'baja_ringan') hargaTiangPerMeter = pricing.baja_ringan / 6; // per meter
    if (spesifikasi.tiang === 'bambu') hargaTiangPerMeter = (pricing.bambu || 15000) / 6; // standar bambu 6 meter
    if (spesifikasi.tiang === 'kayu') hargaTiangPerMeter = (pricing.kayu || 120000) / 4; 
    
    // Jika baja ringan, tiang biasa dibuat double (box) agar kuat menahan beban
    const multiplierTiang = spesifikasi.tiang === 'baja_ringan' ? 2 : 1;
    const totalPanjangTiang = jumlahTitikTiang * dimensi.tinggiTiang * multiplierTiang;
    const biayaTiang = totalPanjangTiang * hargaTiangPerMeter;

    // 3. Dinding (Bata Setengah + Kawat)
    const tinggiBata = spesifikasi.tinggiBataBawah;
    const luasBata = keliling * tinggiBata;
    const kebBata = Math.ceil(luasBata * 70); // 70 pcs/m2
    const kebSemenBata = Math.ceil(luasBata * 0.25);
    const kebPasirBata = luasBata * 0.045;
    const biayaDindingBata = (kebBata * (pricing.bata_merah || 1000)) + (kebSemenBata * pricing.semen) + (kebPasirBata * pricing.pasir);

    const luasKawat = keliling * (dimensi.tinggiTiang - tinggiBata);
    const hargaKawatPerM2 = (pricing.kawat_strimin || 80000) / 10; // asumsi 1 roll 10m2
    const biayaKawat = luasKawat * hargaKawatPerM2;
    const biayaDinding = biayaDindingBata + biayaKawat;

    // 4. Lantai
    let biayaLantai = 0;
    let kebSemenLantai = 0;
    let kebPasirLantai = 0;
    if (spesifikasi.lantai === 'rabat_beton') {
      // tebal 5cm
      const volBeton = luas * 0.05;
      kebSemenLantai = Math.ceil(volBeton * 7); // sak
      kebPasirLantai = volBeton * 0.52;
      const kebKerikilLantai = volBeton * 0.75;
      biayaLantai = (kebSemenLantai * pricing.semen) + (kebPasirLantai * pricing.pasir) + (kebKerikilLantai * pricing.kerikil);
    }

    // 5. Atap & Rangka Atap (Sederhana)
    const luasAtap = (dimensi.panjang + 1) * (dimensi.lebar + 1); // overstek 0.5m keliling
    const rangkaAtapLiner = luasAtap * 1.5; // asumsi total panjang gording
    const biayaRangkaAtap = rangkaAtapLiner * hargaTiangPerMeter;
    
    // Total Kebutuhan Material Rangka Utama (Batang)
    const panjangMaterialUtama = totalPanjangTiang + rangkaAtapLiner;
    let divisorPanjang = 6;
    if (spesifikasi.tiang === 'kayu') divisorPanjang = 4;
    const kebBatangRangka = Math.ceil(panjangMaterialUtama / divisorPanjang);
    
    let hargaAtap = 0;
    let lembarAtap = 0;
    if (spesifikasi.atap === 'seng') {
      lembarAtap = Math.ceil(luasAtap / 1.5); // asumsi efektif seng 1.5m2
      hargaAtap = pricing.seng || 105000;
    } else if (spesifikasi.atap === 'asbes') {
      lembarAtap = Math.ceil(luasAtap / 2); // asbes besar 2m2
      hargaAtap = pricing.asbes || 50000;
    } else {
      lembarAtap = Math.ceil(luasAtap / 1); // spandek/galvalum meter lari
      hargaAtap = pricing.spandek || 60000;
    }
    const biayaPenutupAtap = lembarAtap * hargaAtap;
    const biayaAtapTotal = biayaRangkaAtap + biayaPenutupAtap;

    const totalMaterial = biayaUmpak + biayaTiang + biayaDinding + biayaLantai + biayaAtapTotal;

    // Asumsi Tukang: Borongan harian kasar
    // 1 tukang diasumsikan menyelesaikan 2.5m2 luasan bangunan per hari
    const kapasitasPerTukang = 2.5; 
    const hariKerja = Math.ceil(luas / kapasitasPerTukang / tenagaKerja.jumlahTukang);
    const biayaTukang = hariKerja * tenagaKerja.jumlahTukang * tenagaKerja.upahPerHari;
    const grandTotal = totalMaterial + biayaTukang;

    return {
      keliling, luas, jumlahTitikTiang, luasBata, luasKawat, luasAtap, lembarAtap, kebBatangRangka,
      biayaUmpak, biayaTiang, biayaDinding, biayaLantai, biayaAtapTotal,
      kebSemenTotal: kebSemenUmpak + kebSemenBata + kebSemenLantai,
      kebPasirTotal: kebPasirUmpak + kebPasirBata + kebPasirLantai,
      kebBata,
      totalMaterial, hariKerja, biayaTukang, grandTotal
    };
  }, [dimensi, spesifikasi, pricing, tenagaKerja]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-emerald-600 p-6 text-white">
        <h2 className="text-2xl font-bold">Kalkulator Konstruksi Sederhana (One-Page)</h2>
        <p className="opacity-90">Hitung cepat RAB Kandang, Gudang, atau Garasi Berkonstruksi Ringan.</p>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Kolom Kiri: Input */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Panjang (m)</label>
              <input type="number" min="1" value={dimensi.panjang} onChange={(e) => setDimensi({ ...dimensi, panjang: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Lebar (m)</label>
              <input type="number" min="1" value={dimensi.lebar} onChange={(e) => setDimensi({ ...dimensi, lebar: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Tinggi Tiang (m)</label>
              <input type="number" min="1" value={dimensi.tinggiTiang} onChange={(e) => setDimensi({ ...dimensi, tinggiTiang: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Material Tiang Kolom</label>
              <select value={spesifikasi.tiang} onChange={(e) => setSpesifikasi({ ...spesifikasi, tiang: e.target.value as MaterialTiang })} className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 outline-none">
                <option value="baja_ringan">Besi Baja Ringan</option>
                <option value="kayu">Kayu Kaso</option>
                <option value="bambu">Bambu</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Penutup Atap</label>
              <select value={spesifikasi.atap} onChange={(e) => setSpesifikasi({ ...spesifikasi, atap: e.target.value as MaterialAtap })} className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 outline-none">
                <option value="seng">Seng Gelombang</option>
                <option value="galvalum">Galvalum / Spandek</option>
                <option value="asbes">Asbes</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Jenis Lantai</label>
              <select value={spesifikasi.lantai} onChange={(e) => setSpesifikasi({ ...spesifikasi, lantai: e.target.value as Lantai })} className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 outline-none">
                <option value="tanah">Tanah / Pasir (Tanpa Cor)</option>
                <option value="rabat_beton">Rabat Beton Tipis (Cor 5cm)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Tinggi Pasangan Bata Dinding (m)</label>
              <input type="number" min="0" step="0.1" value={spesifikasi.tinggiBataBawah} onChange={(e) => setSpesifikasi({ ...spesifikasi, tinggiBataBawah: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
              <p className="text-[10px] text-slate-500 leading-tight">Sisa tinggi ruangan akan ditutup kawat strimin / wiremesh.</p>
            </div>
          </div>

          {/* Kontrol Harga Material & Tukang */}
          <div className="pt-6 border-t border-slate-200">
            <h4 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Kontrol Harga & Tenaga Kerja (Rp)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Jumlah Pekerja</label>
                <input type="number" min="1" value={tenagaKerja.jumlahTukang} onChange={(e) => setTenagaKerja({ ...tenagaKerja, jumlahTukang: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Upah/Hari (Rp)</label>
                <input type="number" min="0" step="10000" value={tenagaKerja.upahPerHari} onChange={(e) => setTenagaKerja({ ...tenagaKerja, upahPerHari: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Bata Merah (/pcs)</label>
                <input type="number" min="0" step="100" value={pricing.bata_merah || 1000} onChange={(e) => setPricing({ ...pricing, bata_merah: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Kawat Strimin (/10m²)</label>
                <input type="number" min="0" step="1000" value={pricing.kawat_strimin || 80000} onChange={(e) => setPricing({ ...pricing, kawat_strimin: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
              </div>
              {spesifikasi.atap === 'seng' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Seng (/Lbr)</label>
                  <input type="number" min="0" step="1000" value={pricing.seng || 105000} onChange={(e) => setPricing({ ...pricing, seng: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
                </div>
              )}
              {spesifikasi.atap === 'galvalum' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Spandek (/Lbr)</label>
                  <input type="number" min="0" step="1000" value={pricing.spandek || 60000} onChange={(e) => setPricing({ ...pricing, spandek: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
                </div>
              )}
              {spesifikasi.atap === 'asbes' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Asbes (/Lbr)</label>
                  <input type="number" min="0" step="1000" value={pricing.asbes || 50000} onChange={(e) => setPricing({ ...pricing, asbes: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
                </div>
              )}
              {spesifikasi.tiang === 'baja_ringan' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Baja Ringan (/Btg)</label>
                  <input type="number" min="0" step="1000" value={pricing.baja_ringan} onChange={(e) => setPricing({ ...pricing, baja_ringan: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
                </div>
              )}
              {spesifikasi.tiang === 'bambu' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Bambu (/Btg)</label>
                  <input type="number" min="0" step="1000" value={pricing.bambu || 15000} onChange={(e) => setPricing({ ...pricing, bambu: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
                </div>
              )}
              {spesifikasi.tiang === 'kayu' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Kayu Kaso (/Btg)</label>
                  <input type="number" min="0" step="1000" value={pricing.kayu || 120000} onChange={(e) => setPricing({ ...pricing, kayu: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-emerald-500 outline-none" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Summary Card */}
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-center">
            <DynamicShedSketch 
              panjang={dimensi.panjang} 
              lebar={dimensi.lebar}
              tinggiTiang={dimensi.tinggiTiang} 
              tinggiBataBawah={spesifikasi.tinggiBataBawah} 
              jarakTiang={spesifikasi.jarakTiang} 
              atap={spesifikasi.atap} 
              tiang={spesifikasi.tiang} 
            />
          </div>
          
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
            <h3 className="font-bold text-slate-800 text-lg mb-4 border-b pb-2">Estimasi Material & Biaya</h3>
            
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex justify-between">
              <span>Titik Umpak (Fondasi)</span>
              <span className="font-semibold">{hitungan.jumlahTitikTiang} Titik</span>
            </li>
            <li className="flex justify-between">
              <span>Rangka ({spesifikasi.tiang.replace('_', ' ').toUpperCase()})</span>
              <span className="font-semibold">{hitungan.kebBatangRangka} Batang</span>
            </li>
            <li className="flex justify-between">
              <span>Bata Merah (Bawah)</span>
              <span className="font-semibold">{hitungan.kebBata} Pcs</span>
            </li>
            <li className="flex justify-between">
              <span>Semen (Total)</span>
              <span className="font-semibold">{hitungan.kebSemenTotal} Sak</span>
            </li>
            <li className="flex justify-between">
              <span>Pasir (Total)</span>
              <span className="font-semibold">{hitungan.kebPasirTotal.toFixed(2)} m³</span>
            </li>
            <li className="flex justify-between">
              <span>Kawat Strimin (Dinding Atas)</span>
              <span className="font-semibold">{Math.ceil(hitungan.luasKawat)} m²</span>
            </li>
            <li className="flex justify-between">
              <span>Atap {spesifikasi.atap.toUpperCase()}</span>
              <span className="font-semibold">{hitungan.lembarAtap} Lembar</span>
            </li>
            
            <li className="border-t border-slate-200 pt-3 mt-3 font-semibold text-slate-700 flex justify-between">
              <span>Subtotal Material</span>
              <span>Rp {hitungan.totalMaterial.toLocaleString('id-ID')}</span>
            </li>
            <li className="flex justify-between text-amber-600">
              <span>Biaya Tukang ({hitungan.hariKerja} Hari)</span>
              <span>Rp {hitungan.biayaTukang.toLocaleString('id-ID')}</span>
            </li>
            
            <li className="border-t border-emerald-200 bg-emerald-50 p-3 rounded-lg flex justify-between font-bold text-emerald-800 mt-4 text-base">
              <span>GRAND TOTAL</span>
              <span>Rp {hitungan.grandTotal.toLocaleString('id-ID')}</span>
            </li>
          </ul>
          </div>
          <div className="pt-4 mt-6 border-t border-slate-200">
            <button 
              onClick={() => generateRABShedPDF({
                panjang: dimensi.panjang,
                lebar: dimensi.lebar,
                tinggiTiang: dimensi.tinggiTiang,
                biayaMaterial: hitungan.totalMaterial,
                biayaTukang: hitungan.biayaTukang,
                total: hitungan.grandTotal,
                tiang: spesifikasi.tiang,
                atap: spesifikasi.atap
              })}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Unduh RAB (PDF)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
