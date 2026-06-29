import { useCalculatorStore } from '@/store/useCalculatorStore';
import { useMemo } from 'react';
import DynamicHouseSketch from '../DynamicHouseSketch';
import { generateRABHousePDF } from '@/utils/pdfGenerator';

export default function StepSummary() {
  const state = useCalculatorStore();
  const { panjangBangunan, lebarBangunan, tinggiDinding, fondasi, dinding, lantai, atap, pricing } = state;

  const hitungan = useMemo(() => {
    // Fondasi & Galian
    const volFondasi = fondasi.panjangTotal * 0.27;
    const volGalian = fondasi.panjangTotal * 0.36;
    const biayaMaterialFondasi = (volFondasi * 1.2 * pricing.batu_kali) + (Math.ceil(volFondasi * 3.26) * pricing.semen) + (volFondasi * 0.52 * pricing.pasir);
    const waktuHariFondasi = Math.ceil((volFondasi + volGalian) / fondasi.tenagaKerja.jumlahTukang);
    const biayaTukangFondasi = waktuHariFondasi * fondasi.tenagaKerja.jumlahTukang * fondasi.tenagaKerja.upahPerHari;
    const totalFondasi = biayaMaterialFondasi + biayaTukangFondasi;

    // Dinding & Kolom Struktur
    const luasBersih = Math.max(0, (2 * (panjangBangunan + lebarBangunan) * tinggiDinding) - (dinding.jumlahPintu * 1.6) - (dinding.jumlahJendela * 1.4));
    
    let biayaDindingMaterial = 0;
    let kapasitasTukangDinding = 10;
    
    // Finishing
    const luasPlesteran = luasBersih * 2;
    let kebSemenAcian = 0;
    let kebPasirPlester = 0;
    let kebSemenPlester = 0;
    let biayaFinishing = 0;
    let waktuPlesterAcian = luasPlesteran / 6;

    if (dinding.jenis === 'hebel') {
      kebSemenAcian = Math.ceil(luasPlesteran / 10);
      biayaDindingMaterial = (Math.ceil(luasBersih / 10) * pricing.hebel) + (Math.ceil(luasBersih / 10) * pricing.semen);
      biayaFinishing = kebSemenAcian * (pricing.semen_acian || 65000);
      kapasitasTukangDinding = 10;
    } else if (dinding.jenis === 'bata_merah') {
      kebSemenPlester = Math.ceil(luasPlesteran * 0.15);
      kebPasirPlester = luasPlesteran * 0.02;
      kebSemenAcian = Math.ceil(luasPlesteran / 12);
      biayaDindingMaterial = (Math.ceil(luasBersih * 70) * (pricing.bata_merah || 800)) + (Math.ceil(luasBersih * 0.25) * pricing.semen) + ((luasBersih * 0.045) * pricing.pasir);
      biayaFinishing = (kebSemenPlester * pricing.semen) + (kebPasirPlester * pricing.pasir) + (kebSemenAcian * (pricing.semen_acian || 65000));
      kapasitasTukangDinding = 4;
    } else if (dinding.jenis === 'batako') {
      kebSemenPlester = Math.ceil(luasPlesteran * 0.15);
      kebPasirPlester = luasPlesteran * 0.02;
      kebSemenAcian = Math.ceil(luasPlesteran / 12);
      biayaDindingMaterial = (Math.ceil(luasBersih * 15) * (pricing.batako || 3500)) + (Math.ceil(luasBersih * 0.15) * pricing.semen) + ((luasBersih * 0.025) * pricing.pasir);
      biayaFinishing = (kebSemenPlester * pricing.semen) + (kebPasirPlester * pricing.pasir) + (kebSemenAcian * (pricing.semen_acian || 65000));
      kapasitasTukangDinding = 8;
    }
    
    const totalBiayaDindingTermasukPlester = biayaDindingMaterial + biayaFinishing;
    
    const volBetonTotal = 0.15 * 0.15 * tinggiDinding * dinding.jumlahTitikKolom;
    const kebSemenCor = Math.ceil(volBetonTotal * 7);
    const kebPasirCor = volBetonTotal * 0.52;
    const kebKerikilCor = volBetonTotal * 0.75;
    const kebBesi10 = Math.ceil((4 * (tinggiDinding + 0.5) * dinding.jumlahTitikKolom) / 12);
    const kebBesi6 = Math.ceil((Math.ceil(tinggiDinding / 0.15) * dinding.jumlahTitikKolom * 0.4) / 12);
    const kebKawatBendrat = Math.ceil(dinding.jumlahTitikKolom * 0.5);
    const kebPapanBekisting = Math.ceil((dinding.jumlahTitikKolom * (0.15 * 4) * tinggiDinding) / 0.8);
    
    const biayaCor = (kebSemenCor * pricing.semen) + (kebPasirCor * pricing.pasir) + (kebKerikilCor * pricing.kerikil) + 
                     (kebBesi10 * pricing.besi_10mm) + (kebBesi6 * pricing.besi_6mm) + 
                     (kebKawatBendrat * (pricing.kawat_bendrat || 20000)) + (kebPapanBekisting * (pricing.papan_bekisting || 15000));
    
    const biayaMaterialDinding = totalBiayaDindingTermasukPlester + biayaCor;
    
    const waktuDindingMurni = luasBersih / kapasitasTukangDinding;
    const waktuRakitBesiDanBekisting = dinding.jumlahTitikKolom * 0.5;
    const waktuCor = volBetonTotal / 1;
    const waktuCuring = 2;
    
    const totalManDays = waktuDindingMurni + waktuPlesterAcian + waktuRakitBesiDanBekisting + waktuCor;
    
    const waktuHariDinding = Math.ceil(totalManDays / dinding.tenagaKerja.jumlahTukang) + waktuCuring;
    const biayaTukangDinding = Math.ceil(totalManDays / dinding.tenagaKerja.jumlahTukang) * dinding.tenagaKerja.jumlahTukang * dinding.tenagaKerja.upahPerHari;
    const totalDinding = biayaMaterialDinding + biayaTukangDinding;

    // Lantai
    const luasLantai = panjangBangunan * lebarBangunan;
    const divisor = lantai.jenis === 'granit_60x60' ? 1.44 : 0.96; // 40x40 6 pcs = 0.96
    const hargaDus = lantai.jenis === 'granit_60x60' ? pricing.granit : (pricing.keramik_40x40 || 55000);
    const kebSemenLantai = Math.ceil(luasLantai * 0.25);
    const kebPasirLantai = luasLantai * 0.045;
    const kebPasirUrug = luasLantai * 0.05;
    
    const biayaMaterialLantai = (Math.ceil(luasLantai / divisor) * hargaDus) + (kebSemenLantai * pricing.semen) + ((kebPasirLantai + kebPasirUrug) * pricing.pasir);
    
    const kapasitasPerHari = lantai.jenis === 'granit_60x60' ? 5 : 8;
    const waktuUrugan = luasLantai / 15;
    const waktuPasang = luasLantai / kapasitasPerHari;
    
    const waktuHariLantai = Math.ceil((waktuUrugan + waktuPasang) / lantai.tenagaKerja.jumlahTukang);
    const biayaTukangLantai = waktuHariLantai * lantai.tenagaKerja.jumlahTukang * lantai.tenagaKerja.upahPerHari;
    const totalLantai = biayaMaterialLantai + biayaTukangLantai;

    // Atap
    const overstek = 1;
    const luasAtapMiring = ((panjangBangunan + (overstek * 2)) * (lebarBangunan + (overstek * 2))) / Math.cos((atap.kemiringan || 30) * Math.PI / 180);
    const kebBaja = Math.ceil(luasAtapMiring * 1.2);
    
    let hargaPenutup = pricing.genteng_metal;
    let kebPenutup = Math.ceil(luasAtapMiring / 0.64);
    let kebReng = Math.ceil(luasAtapMiring * 1.5 / 6);
    let kapasitasTukangAtap = 15;

    if (atap.penutup === 'genteng_keramik') {
      hargaPenutup = pricing.genteng_keramik || 75000;
      kebPenutup = Math.ceil(luasAtapMiring * 14.5);
      kebReng = Math.ceil(luasAtapMiring * 2 / 6);
      kapasitasTukangAtap = 10;
    } else if (atap.penutup === 'genteng_beton') {
      hargaPenutup = pricing.genteng_beton || 55000;
      kebPenutup = Math.ceil(luasAtapMiring * 11);
      kebReng = Math.ceil(luasAtapMiring * 2 / 6);
      kapasitasTukangAtap = 10;
    } else if (atap.penutup === 'genteng_tanah_liat') {
      hargaPenutup = pricing.genteng_tanah_liat || 3500;
      kebPenutup = Math.ceil(luasAtapMiring * 25);
      kebReng = Math.ceil(luasAtapMiring * 2.5 / 6);
      kapasitasTukangAtap = 10;
    } else if (atap.penutup === 'spandek') {
      hargaPenutup = pricing.spandek || 60000;
      kebPenutup = Math.ceil(luasAtapMiring / 1);
    } else if (atap.penutup === 'seng') {
      hargaPenutup = pricing.seng || 105000;
      kebPenutup = Math.ceil(luasAtapMiring / 1.5);
    } else if (atap.penutup === 'asbes') {
      hargaPenutup = pricing.asbes || 50000;
      kebPenutup = Math.ceil(luasAtapMiring / 2);
    }
    
    const biayaMaterialAtap = (kebBaja * pricing.baja_ringan) + (kebReng * pricing.reng) + (kebPenutup * hargaPenutup);
    const waktuRakitBajaRingan = luasAtapMiring / 10;
    const waktuPasangPenutup = luasAtapMiring / kapasitasTukangAtap;
    const waktuHariAtap = Math.ceil((waktuRakitBajaRingan + waktuPasangPenutup) / atap.tenagaKerja.jumlahTukang);
    const biayaTukangAtap = waktuHariAtap * atap.tenagaKerja.jumlahTukang * atap.tenagaKerja.upahPerHari;
    const totalAtap = biayaMaterialAtap + biayaTukangAtap;

    const totalMaterial = biayaMaterialFondasi + biayaMaterialDinding + biayaMaterialLantai + biayaMaterialAtap;
    const totalUpah = biayaTukangFondasi + biayaTukangDinding + biayaTukangLantai + biayaTukangAtap;
    const total = totalMaterial + totalUpah;
    const totalHariProyek = waktuHariFondasi + waktuHariDinding + waktuHariLantai + waktuHariAtap;

    return { 
      fondasi: totalFondasi, dinding: totalDinding, lantai: totalLantai, atap: totalAtap, 
      biayaMaterialFondasi, biayaTukangFondasi,
      biayaMaterialDinding: totalBiayaDindingTermasukPlester, biayaTukangDinding,
      biayaMaterialLantai, biayaTukangLantai,
      biayaMaterialAtap, biayaTukangAtap,
      totalMaterial, totalUpah, total, totalHariProyek
    };
  }, [panjangBangunan, lebarBangunan, tinggiDinding, fondasi, dinding, lantai, atap, pricing]);

  const handlePesanTukang = () => {
    window.open('https://gegarap.id', '_blank');
  };

  const handleExportPDF = () => {
    generateRABHousePDF({
      panjang: panjangBangunan,
      lebar: lebarBangunan,
      tinggiDinding: tinggiDinding,
      fondasiMat: hitungan.biayaMaterialFondasi,
      fondasiTukang: hitungan.biayaTukangFondasi,
      dindingMat: hitungan.biayaMaterialDinding,
      dindingTukang: hitungan.biayaTukangDinding,
      lantaiMat: hitungan.biayaMaterialLantai,
      lantaiTukang: hitungan.biayaTukangLantai,
      atapMat: hitungan.biayaMaterialAtap,
      atapTukang: hitungan.biayaTukangAtap,
      total: hitungan.total
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-800">Rekapitulasi Total Proyek</h2>
        <p className="text-slate-500 mt-2">Estimasi kasar seluruh material dan tenaga kerja.</p>
        <div className="mt-6 flex justify-center">
          <DynamicHouseSketch 
            step="summary"
            panjang={panjangBangunan}
            lebar={lebarBangunan}
            tinggiDinding={tinggiDinding}
            atapPenutup={atap.penutup}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-blue-900/5 border border-slate-100 overflow-hidden mt-8">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center">
          <p className="text-blue-100 mb-1">Grand Total (Material + Upah Tukang)</p>
          <h3 className="text-4xl font-extrabold tracking-tight">Rp {hitungan.total.toLocaleString('id-ID')}</h3>
        </div>

        <div className="p-6">
          <table className="w-full text-sm text-left text-slate-600 mb-6">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50">
              <tr>
                <th className="p-4 rounded-tl-lg">Tahapan Pekerjaan</th>
                <th className="p-4 text-right rounded-tr-lg">Total Sub-Biaya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-4">1. Pekerjaan Fondasi</td>
                <td className="p-4 text-right font-medium">Rp {hitungan.fondasi.toLocaleString('id-ID')}</td>
              </tr>
              <tr>
                <td className="p-4">2. Pekerjaan Dinding & Kolom</td>
                <td className="p-4 text-right font-medium">Rp {hitungan.dinding.toLocaleString('id-ID')}</td>
              </tr>
              <tr>
                <td className="p-4">3. Pekerjaan Lantai</td>
                <td className="p-4 text-right font-medium">Rp {hitungan.lantai.toLocaleString('id-ID')}</td>
              </tr>
              <tr>
                <td className="p-4">4. Pekerjaan Rangka & Atap</td>
                <td className="p-4 text-right font-medium">Rp {hitungan.atap.toLocaleString('id-ID')}</td>
              </tr>
            </tbody>
            <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
              <tr>
                <td className="p-4">Total Biaya Material Saja</td>
                <td className="p-4 text-right text-blue-700">Rp {hitungan.totalMaterial.toLocaleString('id-ID')}</td>
              </tr>
              <tr>
                <td className="p-4">Total Biaya Upah Tukang Saja</td>
                <td className="p-4 text-right text-amber-600">Rp {hitungan.totalUpah.toLocaleString('id-ID')}</td>
              </tr>
            </tfoot>
          </table>

          <div className="bg-orange-50 border border-orange-100 p-5 rounded-xl mb-6">
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <button onClick={handleExportPDF} className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Unduh RAB (PDF)
            </button>
            <button onClick={handlePesanTukang} className="flex-1 py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-500/30">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              Pesan Tukang via WhatsApp
            </button>
          </div>
            <h4 className="font-bold text-orange-800 flex items-center gap-2 mb-2 mt-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Estimasi Waktu Proyek
            </h4>
            <p className="text-3xl font-extrabold text-orange-600 mb-2">{hitungan.totalHariProyek} Hari Kerja</p>
            <p className="text-xs text-orange-700">
              *Asumsi pekerjaan dilakukan berurutan (sekuensial). Realisasi lapangan dapat 20-30% lebih cepat jika kontraktor mengerjakan beberapa area secara paralel (tumpang tindih). Waktu ini sudah mengakomodasi waktu tunggu (curing) beton struktur.
            </p>
          </div>
          <button
            onClick={handlePesanTukang}
            className="w-full mt-6 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-4 px-6 rounded-xl shadow-md transition-all hover:shadow-lg transform hover:-translate-y-1 active:translate-y-0 text-lg flex items-center justify-center gap-3 cursor-pointer"
          >
            <span>Posting Proyek & Cari Pemborong</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
          <p className="text-center text-xs text-slate-400 mt-4">
            *Estimasi harga ini bersifat indikatif dan dapat bervariasi sesuai lokasi dan kesepakatan.
          </p>
        </div>
      </div>
    </div>
  );
}
