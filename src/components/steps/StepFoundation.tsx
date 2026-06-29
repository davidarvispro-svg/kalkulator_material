import { useCalculatorStore } from '@/store/useCalculatorStore';
import { useMemo } from 'react';
import DynamicHouseSketch from '../DynamicHouseSketch';

export default function StepFoundation() {
  const { panjangBangunan, lebarBangunan, fondasi, pricing, setFondasi, setPricing } = useCalculatorStore();

  const hitungan = useMemo(() => {
    // Asumsi penampang fondasi trapesium = 0.27 m2
    const volFondasi = fondasi.panjangTotal * 0.27; // m3
    const volGalian = fondasi.panjangTotal * 0.36; // m3 (Asumsi lebar 60cm dalam 60cm)
    const kebBatuKali = volFondasi * 1.2;
    const kebSemen = Math.ceil(volFondasi * 3.26); // sak 40kg
    const kebPasir = volFondasi * 0.52; // m3

    const biayaMaterial = (kebBatuKali * pricing.batu_kali) + (kebSemen * pricing.semen) + (kebPasir * pricing.pasir);
    
    // Tenaga Kerja (Kapasitas: Galian 1m3/hari + Pasang 1m3/hari per orang)
    const waktuHari = Math.ceil((volFondasi + volGalian) / fondasi.tenagaKerja.jumlahTukang);
    const biayaTukang = waktuHari * fondasi.tenagaKerja.jumlahTukang * fondasi.tenagaKerja.upahPerHari;

    const totalBiaya = biayaMaterial + biayaTukang;

    return { 
      volFondasi, volGalian, kebBatuKali, kebSemen, kebPasir, biayaMaterial,
      waktuHari, biayaTukang, totalBiaya
    };
  }, [fondasi, pricing]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800">Tahap 1: Pekerjaan Fondasi</h2>
        <p className="text-slate-500 mt-2">Estimasi kebutuhan material untuk fondasi batu kali.</p>
        <div className="mt-6 flex justify-center">
          <DynamicHouseSketch 
            step="foundation"
            panjang={panjangBangunan}
            lebar={lebarBangunan}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Jenis Fondasi</label>
            <select 
              value={fondasi.jenis}
              onChange={(e) => setFondasi({ jenis: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none bg-white"
            >
              <option value="batu_kali">Batu Kali (Menerus)</option>
              <option value="cakar_ayam" disabled>Cakar Ayam (Segera Hadir)</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Panjang Total Fondasi (m)</label>
            <input 
              type="number" 
              value={fondasi.panjangTotal}
              onChange={(e) => setFondasi({ panjangTotal: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none bg-white"
            />
            <p className="text-xs text-slate-500">Otomatis dihitung dari keliling, sesuaikan jika ada sekat ruangan.</p>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Sesuaikan Harga Material (Rp)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Batu Kali (/m³)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.batu_kali}
                  onChange={(e) => setPricing({ batu_kali: Number(e.target.value) })}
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
                  value={fondasi.tenagaKerja.jumlahTukang}
                  onChange={(e) => setFondasi({ tenagaKerja: { ...fondasi.tenagaKerja, jumlahTukang: Number(e.target.value) } })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Upah Harian (Rp)</label>
                <input 
                  type="number" min="0" step="10000"
                  value={fondasi.tenagaKerja.upahPerHari}
                  onChange={(e) => setFondasi({ tenagaKerja: { ...fondasi.tenagaKerja, upahPerHari: Number(e.target.value) } })}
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
              <span>Galian Tanah (0.6 x 0.6 m)</span>
              <span className="font-semibold">{hitungan.volGalian.toFixed(2)} m³</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Batu Kali</span>
              <span className="font-semibold">{hitungan.kebBatuKali.toFixed(2)} m³</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Semen (40kg)</span>
              <span className="font-semibold">{hitungan.kebSemen} Sak</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Pasir Pasang</span>
              <span className="font-semibold">{hitungan.kebPasir.toFixed(2)} m³</span>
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
