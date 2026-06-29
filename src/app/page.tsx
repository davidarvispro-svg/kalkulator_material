import CalculatorWizard from '@/components/CalculatorWizard';
import { Pickaxe } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-4 bg-blue-600 rounded-2xl shadow-lg mb-4 shadow-blue-500/30">
            <Pickaxe className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Kalkulator Bangun <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">Rumah</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto font-medium">
            Estimasi anggaran material bangunan dengan cepat dan akurat sesuai kebutuhan dan spesifikasi rumah impian Anda.
          </p>

          <div className="pt-4 pb-2">
            <Link href="/sederhana" className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-5 py-2.5 rounded-full transition-all border border-orange-200 shadow-sm hover:shadow">
              Beralih ke Kalkulator Konstruksi Sederhana (Kandang/Gudang)
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </Link>
          </div>
        </header>

        <section>
          <CalculatorWizard />
        </section>
        
        <footer className="text-center text-slate-500 text-sm mt-20 border-t border-slate-200 pt-8 pb-4">
          <p>&copy; 2026 Gegarap.id - Kalkulator Bangun Rumah Hiperlokal.</p>
        </footer>
      </div>
    </main>
  );
}
