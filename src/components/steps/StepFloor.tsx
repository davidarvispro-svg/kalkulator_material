import { useCalculatorStore } from '@/store/useCalculatorStore';
import { useMemo } from 'react';
import DynamicHouseSketch from '../DynamicHouseSketch';

export default function StepFloor() {
  const { lantai, panjangBangunan, lebarBangunan, tinggiDinding, pricing, setLantai, setPricing } = useCalculatorStore();

  const hitungan = useMemo(() => {
    const luasLantai = panjangBangunan * lebarBangunan;
    
    // Material Keramik & Perekat
    const divisor = lantai.jenis === 'granit_60x60' ? 1.44 : 0.96; // 60x60 4pcs=1.44m2, 40x40 6pcs=0.96m2
    const kebDus = Math.ceil(luasLantai / divisor);
    const hargaDus = lantai.jenis === 'granit_60x60' ? pricing.granit : (pricing.keramik_40x40 || 55000);
    const kebSemenLantai = Math.ceil(luasLantai * 0.25);
    const kebPasirLantai = luasLantai * 0.045;
    
    // Urugan Pasir Dasar (Tebal 5cm)
    const kebPasirUrug = luasLantai * 0.05;

    const biayaMaterial = (kebDus * hargaDus) + (kebSemenLantai * pricing.semen) + ((kebPasirLantai + kebPasirUrug) * pricing.pasir);
    
    // Tenaga Kerja
    const kapasitasPerHari = lantai.jenis === 'granit_60x60' ? 5 : 8; // m2 per orang per hari
    const waktuUrugan = luasLantai / 15; // 15m2 per orang untuk urugan
    const waktuPasang = luasLantai / kapasitasPerHari;
    
    const waktuHari = Math.ceil((waktuUrugan + waktuPasang) / lantai.tenagaKerja.jumlahTukang);
    const biayaTukang = waktuHari * lantai.tenagaKerja.jumlahTukang * lantai.tenagaKerja.upahPerHari;

    const totalBiaya = biayaMaterial + biayaTukang;

    return { 
      luasLantai, kebDus, hargaDus, kebSemenLantai, kebPasirLantai, kebPasirUrug, biayaMaterial,
      waktuHari, biayaTukang, totalBiaya 
    };
  }, [lantai, panjangBangunan, lebarBangunan, pricing]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800">Tahap 3: Pekerjaan Lantai</h2>
        <p className="text-slate-500 mt-2">Hitung kebutuhan penutup lantai dan perekat.</p>
        <div className="mt-6 flex justify-center">
          <DynamicHouseSketch 
            step="floor"
            panjang={panjangBangunan}
            lebar={lebarBangunan}
            tinggiDinding={tinggiDinding}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Jenis Material Lantai</label>
            <select 
              value={lantai.jenis}
              onChange={(e) => setLantai({ jenis: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
            >
              <option value="granit_60x60">Granit 60x60</option>
              <option value="keramik_40x40">Keramik 40x40</option>
            </select>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Sesuaikan Harga Material (Rp)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Granit (/Dus)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.granit}
                  onChange={(e) => setPricing({ granit: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Keramik (/Dus)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.keramik_40x40}
                  onChange={(e) => setPricing({ keramik_40x40: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Semen (/Sak)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.semen}
                  onChange={(e) => setPricing({ semen: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Pasir (/m³)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.pasir}
                  onChange={(e) => setPricing({ pasir: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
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
                  value={lantai.tenagaKerja.jumlahTukang}
                  onChange={(e) => setLantai({ tenagaKerja: { ...lantai.tenagaKerja, jumlahTukang: Number(e.target.value) } })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Upah Harian (Rp)</label>
                <input 
                  type="number" min="0" step="10000"
                  value={lantai.tenagaKerja.upahPerHari}
                  onChange={(e) => setLantai({ tenagaKerja: { ...lantai.tenagaKerja, upahPerHari: Number(e.target.value) } })}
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
              <span>Luas Lantai</span>
              <span className="font-semibold">{hitungan.luasLantai} m²</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>{lantai.jenis === 'granit_60x60' ? 'Granit 60x60' : 'Keramik 40x40'}</span>
              <span className="font-semibold">{hitungan.kebDus} Dus</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Semen (40kg)</span>
              <span className="font-semibold">{hitungan.kebSemenLantai} Sak</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Pasir Urug (Dasar 5cm)</span>
              <span className="font-semibold">{hitungan.kebPasirUrug.toFixed(2)} m³</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Pasir Pasang Keramik</span>
              <span className="font-semibold">{hitungan.kebPasirLantai.toFixed(2)} m³</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Estimasi Waktu Pengerjaan</span>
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
