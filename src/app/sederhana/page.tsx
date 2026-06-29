import SimpleCalculator from '@/components/SimpleCalculator';
import Link from 'next/link';

export default function SederhanaPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-emerald-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-4 bg-emerald-600 rounded-2xl shadow-lg mb-4 shadow-emerald-500/30">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 20v-8L12 4l9 8v8"/><path d="M8 20v-5h8v5"/><path d="M21 12H3"/></svg>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Kalkulator Konstruksi <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Sederhana</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto font-medium">
            Estimasi anggaran material untuk bangunan non-permanen seperti Kandang, Gudang, atau Garasi secara cepat.
          </p>
          
          <div className="pt-4">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-full transition-colors border border-emerald-200">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              Kembali ke Kalkulator Bangun Rumah
            </Link>
          </div>
        </header>

        <section>
          <SimpleCalculator />
        </section>
        
        <footer className="text-center text-slate-500 text-sm mt-20 border-t border-slate-200 pt-8 pb-4">
          <p>&copy; 2026 Gegarap.id - Kalkulator Konstruksi Sederhana.</p>
        </footer>
      </div>
    </main>
  );
}
