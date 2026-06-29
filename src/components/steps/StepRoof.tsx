import { useCalculatorStore } from '@/store/useCalculatorStore';
import { useMemo } from 'react';
import DynamicHouseSketch from '../DynamicHouseSketch';

export default function StepRoof() {
  const { atap, panjangBangunan, lebarBangunan, tinggiDinding, pricing, setAtap, setPricing } = useCalculatorStore();

  const hitungan = useMemo(() => {
    // Luas Atap Miring = (Panjang + Overstek) * (Lebar + Overstek) / cos(Kemiringan)
    const overstek = 1; // Asumsi 1 meter (0.5m kiri kanan)
    const rad = (atap.kemiringan * Math.PI) / 180;
    const luasAtapMiring = ((panjangBangunan + overstek) * (lebarBangunan + overstek)) / Math.cos(rad);

    const kebBajaRingan = Math.ceil(luasAtapMiring * 1.2); // batang
    
    // Penutup & Reng dinamis
    let hargaPenutup = pricing.genteng_metal;
    let kebPenutup = Math.ceil(luasAtapMiring / 0.64); // Lembar metal
    let kebReng = Math.ceil(luasAtapMiring * 1.5 / 6); // Reng standar (batang 6m)
    let kapasitasTukang = 15;

    if (atap.penutup === 'genteng_keramik') {
      hargaPenutup = pricing.genteng_keramik || 75000;
      kebPenutup = Math.ceil(luasAtapMiring * 14.5); // pcs
      kebReng = Math.ceil(luasAtapMiring * 2 / 6); // Reng rapat
      kapasitasTukang = 10;
    } else if (atap.penutup === 'genteng_beton') {
      hargaPenutup = pricing.genteng_beton || 55000;
      kebPenutup = Math.ceil(luasAtapMiring * 11); // pcs
      kebReng = Math.ceil(luasAtapMiring * 2 / 6);
      kapasitasTukang = 10;
    } else if (atap.penutup === 'genteng_tanah_liat') {
      hargaPenutup = pricing.genteng_tanah_liat || 3500;
      kebPenutup = Math.ceil(luasAtapMiring * 25); // pcs
      kebReng = Math.ceil(luasAtapMiring * 2.5 / 6); // Reng paling rapat
      kapasitasTukang = 10;
    } else if (atap.penutup === 'spandek') {
      hargaPenutup = pricing.spandek || 60000;
      kebPenutup = Math.ceil(luasAtapMiring / 1); // lbr
    } else if (atap.penutup === 'seng') {
      hargaPenutup = pricing.seng || 105000;
      kebPenutup = Math.ceil(luasAtapMiring / 1.5);
    } else if (atap.penutup === 'asbes') {
      hargaPenutup = pricing.asbes || 50000;
      kebPenutup = Math.ceil(luasAtapMiring / 2);
    }

    const biayaBaja = kebBajaRingan * pricing.baja_ringan;
    const biayaReng = kebReng * pricing.reng;
    const biayaPenutup = kebPenutup * hargaPenutup;
    const biayaMaterial = biayaBaja + biayaReng + biayaPenutup;
    
    // Tenaga Kerja
    const waktuRakitBajaRingan = luasAtapMiring / 10; // Asumsi 10m2 per orang per hari untuk rangka baja ringan
    const waktuPasangPenutup = luasAtapMiring / kapasitasTukang;
    
    const waktuHari = Math.ceil((waktuRakitBajaRingan + waktuPasangPenutup) / atap.tenagaKerja.jumlahTukang);
    const biayaTukang = waktuHari * atap.tenagaKerja.jumlahTukang * atap.tenagaKerja.upahPerHari;

    const totalBiaya = biayaMaterial + biayaTukang;

    return { 
      luasAtapMiring, kebBajaRingan, kebReng, kebPenutup, biayaMaterial,
      waktuHari, biayaTukang, totalBiaya 
    };
  }, [atap, panjangBangunan, lebarBangunan, pricing]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800">Tahap 4: Pekerjaan Rangka & Atap</h2>
        <p className="text-slate-500 mt-2">Kalkulasi rangka baja ringan dan penutup atap.</p>
        <div className="mt-6 flex justify-center">
          <DynamicHouseSketch 
            step="roof"
            panjang={panjangBangunan}
            lebar={lebarBangunan}
            tinggiDinding={tinggiDinding}
            atapPenutup={atap.penutup}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Kemiringan Atap (Derajat)</label>
            <input 
              type="number" min="5" max="60"
              value={atap.kemiringan}
              onChange={(e) => setAtap({ kemiringan: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Rangka Atap</label>
            <select 
              value={atap.rangka}
              onChange={(e) => setAtap({ rangka: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
            >
              <option value="baja_ringan">Baja Ringan (Kanal C & Reng)</option>
              <option value="kayu" disabled>Kayu (Segera Hadir)</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Penutup Atap</label>
            <select 
              value={atap.penutup}
              onChange={(e) => setAtap({ penutup: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
            >
              <option value="genteng_metal">Genteng Metal Pasir</option>
              <option value="genteng_keramik">Genteng Keramik (ex. Kanmuri)</option>
              <option value="genteng_beton">Genteng Beton (ex. Monier)</option>
              <option value="genteng_tanah_liat">Genteng Tanah Liat (Mantili/Morando)</option>
              <option value="spandek">Spandek / Galvalum</option>
              <option value="seng">Seng Gelombang</option>
              <option value="asbes">Asbes</option>
            </select>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Sesuaikan Harga Material (Rp)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Baja Ringan (/Btg)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.baja_ringan}
                  onChange={(e) => setPricing({ baja_ringan: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Reng Baja (/Btg)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.reng}
                  onChange={(e) => setPricing({ reng: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              {atap.penutup === 'genteng_metal' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">G. Metal (/Lbr)</label>
                  <input 
                    type="number" min="0" step="1000"
                    value={pricing.genteng_metal}
                    onChange={(e) => setPricing({ genteng_metal: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {atap.penutup === 'genteng_keramik' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">G. Keramik (/Pcs)</label>
                  <input 
                    type="number" min="0" step="1000"
                    value={pricing.genteng_keramik || 75000}
                    onChange={(e) => setPricing({ genteng_keramik: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {atap.penutup === 'genteng_beton' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">G. Beton (/Pcs)</label>
                  <input 
                    type="number" min="0" step="500"
                    value={pricing.genteng_beton || 55000}
                    onChange={(e) => setPricing({ genteng_beton: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {atap.penutup === 'genteng_tanah_liat' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">G. Tanah Liat (/Pcs)</label>
                  <input 
                    type="number" min="0" step="100"
                    value={pricing.genteng_tanah_liat || 3500}
                    onChange={(e) => setPricing({ genteng_tanah_liat: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {atap.penutup === 'spandek' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Spandek (/Lbr)</label>
                  <input 
                    type="number" min="0" step="1000"
                    value={pricing.spandek || 60000}
                    onChange={(e) => setPricing({ spandek: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {atap.penutup === 'seng' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Seng (/Lbr)</label>
                  <input 
                    type="number" min="0" step="1000"
                    value={pricing.seng || 105000}
                    onChange={(e) => setPricing({ seng: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {atap.penutup === 'asbes' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Asbes (/Lbr)</label>
                  <input 
                    type="number" min="0" step="1000"
                    value={pricing.asbes || 50000}
                    onChange={(e) => setPricing({ asbes: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              Tenaga Kerja (Tukang)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Jumlah Pekerja</label>
                <input 
                  type="number" min="1"
                  value={atap.tenagaKerja.jumlahTukang}
                  onChange={(e) => setAtap({ tenagaKerja: { ...atap.tenagaKerja, jumlahTukang: Number(e.target.value) } })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Upah Harian (Rp)</label>
                <input 
                  type="number" min="0" step="10000"
                  value={atap.tenagaKerja.upahPerHari}
                  onChange={(e) => setAtap({ tenagaKerja: { ...atap.tenagaKerja, upahPerHari: Number(e.target.value) } })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-700 mb-4">Estimasi Material & Upah</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Baja Ringan (Kaso)</span>
              <span className="font-semibold">{hitungan.kebBajaRingan} Batang</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Reng Baja</span>
              <span className="font-semibold">{hitungan.kebReng} Batang</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Penutup Atap (Total)</span>
              <span className="font-semibold">{hitungan.kebPenutup} {atap.penutup === 'spandek' || atap.penutup === 'genteng_metal' ? 'Lembar' : 'Pcs'}</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Estimasi Waktu</span>
              <span className="font-semibold text-amber-600">{hitungan.waktuHari} Hari</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Biaya Tukang</span>
              <span className="font-semibold">Rp {hitungan.biayaTukang.toLocaleString('id-ID')}</span>
            </li>
          </ul>
          <div className="mt-6 pt-4 border-t border-slate-200">
            <div className="flex justify-between items-center text-blue-700 font-bold text-lg">
              <span>Total Biaya</span>
              <span>Rp {hitungan.totalBiaya.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
