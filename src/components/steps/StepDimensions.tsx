import { useCalculatorStore } from '@/store/useCalculatorStore';

export default function StepDimensions() {
  const { 
    panjangBangunan, lebarBangunan, tinggiDinding, 
    jumlahKamarTidur, jumlahKamarMandi, jumlahRuangTamu,
    setDimensions 
  } = useCalculatorStore();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800">Dimensi Utama Bangunan</h2>
        <p className="text-slate-500 mt-2">Masukkan ukuran dasar rencana rumah Anda dalam satuan meter.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Panjang Bangunan (m)</label>
          <input 
            type="number" 
            min="1"
            value={panjangBangunan}
            onChange={(e) => setDimensions({ panjangBangunan: Number(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none bg-white"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Lebar Bangunan (m)</label>
          <input 
            type="number" 
            min="1"
            value={lebarBangunan}
            onChange={(e) => setDimensions({ lebarBangunan: Number(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none bg-white"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Tinggi Dinding (m)</label>
          <input 
            type="number" 
            min="1"
            value={tinggiDinding}
            onChange={(e) => setDimensions({ tinggiDinding: Number(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none bg-white"
          />
        </div>
      </div>

      <div className="text-center mt-12 mb-6">
        <h3 className="text-xl font-bold text-slate-800">Partisi Ruangan</h3>
        <p className="text-slate-500 text-sm mt-1">Digunakan untuk menghitung tambahan sekat dinding dan fondasi dalam.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Kamar Tidur</label>
          <input 
            type="number" min="0"
            value={jumlahKamarTidur}
            onChange={(e) => setDimensions({ jumlahKamarTidur: Number(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none bg-white"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Kamar Mandi</label>
          <input 
            type="number" min="0"
            value={jumlahKamarMandi}
            onChange={(e) => setDimensions({ jumlahKamarMandi: Number(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none bg-white"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Ruang Tamu / Keluarga</label>
          <input 
            type="number" min="0"
            value={jumlahRuangTamu}
            onChange={(e) => setDimensions({ jumlahRuangTamu: Number(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none bg-white"
          />
        </div>
      </div>

      <div className="mt-8 bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-start gap-4">
        <p className="text-sm text-blue-800">
          <strong>Info:</strong> Luas kotor bangunan saat ini adalah <span className="font-bold">{panjangBangunan * lebarBangunan} m²</span>.
        </p>
      </div>
    </div>
  );
}
