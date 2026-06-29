import { useCalculatorStore } from '@/store/useCalculatorStore';
import { useMemo } from 'react';
import DynamicHouseSketch from '../DynamicHouseSketch';

export default function StepWalls() {
  const { dinding, panjangBangunan, lebarBangunan, tinggiDinding, pricing, setDinding, setPricing } = useCalculatorStore();

  const hitungan = useMemo(() => {
    // 1. Dinding
    const luasKotor = 2 * (panjangBangunan + lebarBangunan) * tinggiDinding;
    const luasPintu = dinding.jumlahPintu * 1.6;
    const luasJendela = dinding.jumlahJendela * 1.4;
    const luasBersih = Math.max(0, luasKotor - (luasPintu + luasJendela));
    
    let kebHebel = 0;
    let kebBataMerah = 0;
    let kebBatako = 0;
    let kebSemenDinding = 0;
    let kebPasirDinding = 0;
    let biayaDindingMaterial = 0;
    let kapasitasTukangDinding = 10; // m2 per hari per orang

    // Tambahan Finishing: Plester & Acian
    const luasPlesteran = luasBersih * 2; // Luar & Dalam
    let kebSemenAcian = 0;
    let kebPasirPlester = 0;
    let kebSemenPlester = 0;
    let biayaFinishing = 0;
    let waktuPlesterAcian = luasPlesteran / 6; // Asumsi 1 orang menyelesaikan 6m2 (plester + acian) per hari

    if (dinding.jenis === 'hebel') {
      kebHebel = Math.ceil(luasBersih * 8.3); // 8.3 pcs per m2
      kebSemenDinding = Math.ceil(luasBersih / 10); // 1 sak mortar perekat per 10m2
      kebSemenAcian = Math.ceil(luasPlesteran / 10); // Acian mortar
      biayaDindingMaterial = (Math.ceil(luasBersih / 10) * pricing.hebel) + (kebSemenDinding * pricing.semen);
      biayaFinishing = kebSemenAcian * (pricing.semen_acian || 65000);
      kapasitasTukangDinding = 10;
    } else if (dinding.jenis === 'bata_merah') {
      kebBataMerah = Math.ceil(luasBersih * 70);
      kebSemenDinding = Math.ceil(luasBersih * 0.25);
      kebPasirDinding = luasBersih * 0.045;
      kebSemenPlester = Math.ceil(luasPlesteran * 0.15);
      kebPasirPlester = luasPlesteran * 0.02;
      kebSemenAcian = Math.ceil(luasPlesteran / 12);
      biayaDindingMaterial = (kebBataMerah * (pricing.bata_merah || 1000)) + (kebSemenDinding * pricing.semen) + (kebPasirDinding * pricing.pasir);
      biayaFinishing = (kebSemenPlester * pricing.semen) + (kebPasirPlester * pricing.pasir) + (kebSemenAcian * (pricing.semen_acian || 65000));
      kapasitasTukangDinding = 4;
    } else if (dinding.jenis === 'batako') {
      kebBatako = Math.ceil(luasBersih * 15);
      kebSemenDinding = Math.ceil(luasBersih * 0.15);
      kebPasirDinding = luasBersih * 0.025;
      kebSemenPlester = Math.ceil(luasPlesteran * 0.15);
      kebPasirPlester = luasPlesteran * 0.02;
      kebSemenAcian = Math.ceil(luasPlesteran / 12);
      biayaDindingMaterial = (kebBatako * (pricing.batako || 3500)) + (kebSemenDinding * pricing.semen) + (kebPasirDinding * pricing.pasir);
      biayaFinishing = (kebSemenPlester * pricing.semen) + (kebPasirPlester * pricing.pasir) + (kebSemenAcian * (pricing.semen_acian || 65000));
      kapasitasTukangDinding = 8;
    }

    const totalBiayaDindingTermasukPlester = biayaDindingMaterial + biayaFinishing;

    // Cor Kolom Praktis (15x15 cm)
    const volBetonTotal = 0.15 * 0.15 * tinggiDinding * dinding.jumlahTitikKolom;
    const kebSemenCor = Math.ceil(volBetonTotal * 7); // sak (40kg) per m3
    const kebPasirCor = volBetonTotal * 0.52; // m3
    const kebKerikilCor = volBetonTotal * 0.75; // m3
    
    // Besi (1 batang = 12m)
    const panjangBesi10 = 4 * (tinggiDinding + 0.5) * dinding.jumlahTitikKolom;
    const kebBesi10 = Math.ceil(panjangBesi10 / 12);
    
    const jumlahSengkang = Math.ceil(tinggiDinding / 0.15) * dinding.jumlahTitikKolom;
    const panjangBesi6 = jumlahSengkang * 0.4; // Keliling sengkang 15x15 = 40cm
    const kebBesi6 = Math.ceil(panjangBesi6 / 12);
    const kebKawatBendrat = Math.ceil(dinding.jumlahTitikKolom * 0.5); // kg

    // Bekisting
    const luasBekisting = dinding.jumlahTitikKolom * (0.15 * 4) * tinggiDinding;
    const kebPapanBekisting = Math.ceil(luasBekisting / 0.8); // 1 papan 4mx20cm = 0.8m2

    const biayaCor = (kebSemenCor * pricing.semen) + (kebPasirCor * pricing.pasir) + (kebKerikilCor * pricing.kerikil) + 
                     (kebBesi10 * pricing.besi_10mm) + (kebBesi6 * pricing.besi_6mm) + 
                     (kebKawatBendrat * (pricing.kawat_bendrat || 20000)) + (kebPapanBekisting * (pricing.papan_bekisting || 15000));

    const biayaMaterial = totalBiayaDindingTermasukPlester + biayaCor;

    // Tenaga Kerja & Durasi Waktu
    const waktuDindingMurni = luasBersih / kapasitasTukangDinding;
    const waktuRakitBesiDanBekisting = dinding.jumlahTitikKolom * 0.5; // Rakit & cetak 0.5 hr per titik
    const waktuCor = volBetonTotal / 1;
    
    // Waktu tunggu pengeringan (Curing time)
    const waktuCuring = 2; // Fixed 2 hari delay
    
    // Total Man Hours
    const totalManDays = waktuDindingMurni + waktuPlesterAcian + waktuRakitBesiDanBekisting + waktuCor;
    
    const waktuHari = Math.ceil(totalManDays / dinding.tenagaKerja.jumlahTukang) + waktuCuring;
    
    // Biaya Tukang (Curing time tidak dibayar upah kerja aktif, jadi dikeluarkan dari hitungan uang, tapi masuk ke durasi jadwal)
    const biayaTukang = Math.ceil(totalManDays / dinding.tenagaKerja.jumlahTukang) * dinding.tenagaKerja.jumlahTukang * dinding.tenagaKerja.upahPerHari;

    const totalBiaya = biayaMaterial + biayaTukang;

    return { 
      luasBersih, luasPlesteran, kebHebel, kebBataMerah, kebBatako, kebSemenDinding, kebPasirDinding, 
      kebSemenAcian, kebSemenPlester, kebPasirPlester, totalBiayaDindingTermasukPlester,
      volBetonTotal, kebSemenCor, kebPasirCor, kebKerikilCor, kebBesi10, kebBesi6, kebKawatBendrat, kebPapanBekisting, biayaCor,
      biayaMaterial, waktuHari, waktuCuring, biayaTukang, totalBiaya 
    };
  }, [dinding, panjangBangunan, lebarBangunan, tinggiDinding, pricing]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800">Tahap 2: Dinding & Struktur Kolom</h2>
        <p className="text-slate-500 mt-2">Hitung kebutuhan material dinding dan kolom beton praktis.</p>
        <div className="mt-6 flex justify-center">
          <DynamicHouseSketch 
            step="walls"
            panjang={panjangBangunan}
            lebar={lebarBangunan}
            tinggiDinding={tinggiDinding}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Jumlah Pintu</label>
              <input 
                type="number" min="0"
                value={dinding.jumlahPintu}
                onChange={(e) => setDinding({ jumlahPintu: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Jumlah Jendela</label>
              <input 
                type="number" min="0"
                value={dinding.jumlahJendela}
                onChange={(e) => setDinding({ jumlahJendela: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Material Dinding</label>
            <select 
              value={dinding.jenis}
              onChange={(e) => setDinding({ jenis: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
            >
              <option value="hebel">Bata Ringan (Hebel)</option>
              <option value="bata_merah">Bata Merah</option>
              <option value="batako">Batako Press</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Jumlah Titik Kolom Cor</label>
            <input 
              type="number" min="4"
              value={dinding.jumlahTitikKolom}
              onChange={(e) => setDinding({ jumlahTitikKolom: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none bg-white"
            />
            <p className="text-xs text-slate-500">Kolom praktis biasanya ditempatkan di tiap sudut dan pertemuan dinding.</p>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Sesuaikan Harga Material (Rp)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              {dinding.jenis === 'hebel' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Harga Hebel (m³)</label>
                  <input 
                    type="number" min="0" step="10000"
                    value={pricing.hebel}
                    onChange={(e) => setPricing({ hebel: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {dinding.jenis === 'bata_merah' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Harga Bata Merah (/pcs)</label>
                  <input 
                    type="number" min="0" step="10"
                    value={pricing.bata_merah || 1000}
                    onChange={(e) => setPricing({ bata_merah: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              {dinding.jenis === 'batako' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Harga Batako (/pcs)</label>
                  <input 
                    type="number" min="0" step="100"
                    value={pricing.batako || 3500}
                    onChange={(e) => setPricing({ batako: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                  />
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Semen Perekat (/Sak)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.semen}
                  onChange={(e) => setPricing({ semen: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Semen Acian (/Sak)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.semen_acian || 65000}
                  onChange={(e) => setPricing({ semen_acian: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Kerikil (/m³)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.kerikil}
                  onChange={(e) => setPricing({ kerikil: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Besi 10mm (/Btg)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.besi_10mm}
                  onChange={(e) => setPricing({ besi_10mm: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Besi 6mm (/Btg)</label>
                <input 
                  type="number" min="0" step="1000"
                  value={pricing.besi_6mm}
                  onChange={(e) => setPricing({ besi_6mm: Number(e.target.value) })}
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
                  value={dinding.tenagaKerja.jumlahTukang}
                  onChange={(e) => setDinding({ tenagaKerja: { ...dinding.tenagaKerja, jumlahTukang: Number(e.target.value) } })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Upah Harian (Rp)</label>
                <input 
                  type="number" min="0" step="10000"
                  value={dinding.tenagaKerja.upahPerHari}
                  onChange={(e) => setDinding({ tenagaKerja: { ...dinding.tenagaKerja, upahPerHari: Number(e.target.value) } })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-500 outline-none bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-700 mb-4">Estimasi Material Dinding</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            {dinding.jenis === 'hebel' && (
              <li className="flex justify-between border-b border-slate-200 pb-2">
                <span>Bata Ringan (Hebel)</span>
                <span className="font-semibold">{Math.ceil(hitungan.kebHebel / 83)} m³</span>
              </li>
            )}
            {dinding.jenis === 'bata_merah' && (
              <li className="flex justify-between border-b border-slate-200 pb-2">
                <span>Bata Merah</span>
                <span className="font-semibold">{hitungan.kebBataMerah} Pcs</span>
              </li>
            )}
            {dinding.jenis === 'batako' && (
              <li className="flex justify-between border-b border-slate-200 pb-2">
                <span>Batako Press</span>
                <span className="font-semibold">{hitungan.kebBatako} Pcs</span>
              </li>
            )}
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Semen Pemasangan & Cor</span>
              <span className="font-semibold">{hitungan.kebSemenDinding + hitungan.kebSemenCor} Sak</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Semen Plesteran & Acian</span>
              <span className="font-semibold">{hitungan.kebSemenPlester + hitungan.kebSemenAcian} Sak</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Pasir Pasang & Beton</span>
              <span className="font-semibold">{(hitungan.kebPasirDinding + hitungan.kebPasirCor + hitungan.kebPasirPlester).toFixed(2)} m³</span>
            </li>
          </ul>

          <h3 className="font-bold text-slate-700 mt-6 mb-4">Estimasi Kolom Struktur</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Kerikil / Split</span>
              <span className="font-semibold">{hitungan.kebKerikilCor.toFixed(2)} m³</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Besi Beton 10mm</span>
              <span className="font-semibold">{hitungan.kebBesi10} Batang</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Papan Bekisting (4m)</span>
              <span className="font-semibold">{hitungan.kebPapanBekisting} Lembar</span>
            </li>
            <li className="flex justify-between">
              <span>Kawat Bendrat</span>
              <span className="font-semibold">{hitungan.kebKawatBendrat} Kg</span>
            </li>
          </ul>

          <h3 className="font-bold text-slate-700 mt-6 mb-4">Estimasi Waktu & Tenaga Kerja</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Jadwal Pekerjaan Aktif</span>
              <span className="font-semibold">{hitungan.waktuHari - hitungan.waktuCuring} Hari</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Waktu Tunggu Cor (Curing)</span>
              <span className="font-semibold text-blue-600">+{hitungan.waktuCuring} Hari</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Total Estimasi Waktu</span>
              <span className="font-semibold text-amber-600">{hitungan.waktuHari} Hari</span>
            </li>
            <li className="flex justify-between border-b border-slate-200 pb-2">
              <span>Biaya Tukang</span>
              <span className="font-semibold">Rp {hitungan.biayaTukang.toLocaleString('id-ID')}</span>
            </li>
          </ul>

          <div className="mt-6 pt-4 border-t border-slate-200">
            <div className="flex justify-between items-center text-blue-700 font-bold text-lg">
              <span>Total Biaya (Material & Upah)</span>
              <span>Rp {hitungan.totalBiaya.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
