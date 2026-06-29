import { create } from 'zustand';
import { HouseProjectState, PricingModel } from '@/types/calculator';
import defaultPricing from '@/data/pricing.json';

interface CalculatorState extends HouseProjectState {
  pricing: PricingModel;
  setDimensions: (dimensi: Partial<Pick<HouseProjectState, 'panjangBangunan' | 'lebarBangunan' | 'tinggiDinding' | 'jumlahKamarTidur' | 'jumlahKamarMandi' | 'jumlahRuangTamu'>>) => void;
  setFondasi: (fondasi: Partial<HouseProjectState['fondasi']>) => void;
  setDinding: (dinding: Partial<HouseProjectState['dinding']>) => void;
  setLantai: (lantai: Partial<HouseProjectState['lantai']>) => void;
  setAtap: (atap: Partial<HouseProjectState['atap']>) => void;
  setPricing: (pricing: Partial<PricingModel>) => void;
}

const initialState: HouseProjectState = {
  panjangBangunan: 6,
  lebarBangunan: 6,
  tinggiDinding: 3,
  jumlahKamarTidur: 2,
  jumlahKamarMandi: 1,
  jumlahRuangTamu: 1,
  fondasi: {
    jenis: 'batu_kali',
    panjangTotal: 42, // (6+6)*2 = 24. Sekat: (2*6)+(1*3)+(1*3) = 18. Total = 42
    tenagaKerja: { jumlahTukang: 3, upahPerHari: 150000 },
  },
  dinding: {
    jenis: 'hebel',
    jumlahPintu: 2,
    jumlahJendela: 3,
    jumlahTitikKolom: 10, // 4 sudut + 6 sekat dalam
    tenagaKerja: { jumlahTukang: 3, upahPerHari: 150000 },
  },
  lantai: {
    jenis: 'granit_60x60',
    tenagaKerja: { jumlahTukang: 3, upahPerHari: 150000 },
  },
  atap: {
    rangka: 'baja_ringan',
    penutup: 'genteng_metal',
    kemiringan: 30,
    tenagaKerja: { jumlahTukang: 3, upahPerHari: 150000 },
  },
};

export const useCalculatorStore = create<CalculatorState>((set) => ({
  ...initialState,
  pricing: defaultPricing as PricingModel,
  
  setDimensions: (dimensi) => set((state) => {
    const newPanjang = dimensi.panjangBangunan ?? state.panjangBangunan;
    const newLebar = dimensi.lebarBangunan ?? state.lebarBangunan;
    
    // Auto-scale default rooms if changing building size
    let autoKamar = state.jumlahKamarTidur;
    let autoKamarMandi = state.jumlahKamarMandi;
    let autoRuangTamu = state.jumlahRuangTamu;
    
    if (dimensi.panjangBangunan !== undefined || dimensi.lebarBangunan !== undefined) {
      const area = newPanjang * newLebar;
      const factor = Math.max(1, Math.floor(area / 36));
      autoKamar = factor * 2;
      autoKamarMandi = factor;
      autoRuangTamu = factor;
    }
    
    const finalKamar = dimensi.jumlahKamarTidur ?? autoKamar;
    const finalKamarMandi = dimensi.jumlahKamarMandi ?? autoKamarMandi;
    const finalRuangTamu = dimensi.jumlahRuangTamu ?? autoRuangTamu;

    const kelilingLuar = (newPanjang + newLebar) * 2;
    const partisiDalam = (finalKamar * 6) + (finalKamarMandi * 3) + (finalRuangTamu * 3);
    
    const titikKolom = 4 + (finalKamar * 2) + finalKamarMandi + finalRuangTamu;

    return {
      ...state,
      ...dimensi,
      jumlahKamarTidur: finalKamar,
      jumlahKamarMandi: finalKamarMandi,
      jumlahRuangTamu: finalRuangTamu,
      fondasi: {
        ...state.fondasi,
        panjangTotal: kelilingLuar + partisiDalam
      },
      dinding: {
        ...state.dinding,
        jumlahTitikKolom: titikKolom
      }
    };
  }),
  setFondasi: (fondasi) => set((state) => ({ fondasi: { ...state.fondasi, ...fondasi } })),
  setDinding: (dinding) => set((state) => ({ dinding: { ...state.dinding, ...dinding } })),
  setLantai: (lantai) => set((state) => ({ lantai: { ...state.lantai, ...lantai } })),
  setAtap: (atap) => set((state) => ({ atap: { ...state.atap, ...atap } })),
  setPricing: (pricing) => set((state) => ({ pricing: { ...state.pricing, ...pricing } })),
}));
