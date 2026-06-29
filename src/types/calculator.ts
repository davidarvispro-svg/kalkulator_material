export interface PricingModel {
  hebel: number;
  bata_merah: number;
  batako: number;
  semen: number;
  semen_acian: number;
  pasir: number;
  batu_kali: number;
  cakar_ayam?: number;
  granit: number;
  keramik_40x40?: number;
  baja_ringan: number;
  papan_bekisting: number;
  kawat_bendrat: number;
  kayu?: number;
  bambu?: number;
  kawat_strimin?: number;
  reng: number;
  genteng_metal: number;
  genteng_keramik?: number;
  genteng_beton?: number;
  genteng_tanah_liat?: number;
  spandek?: number;
  seng?: number;
  asbes?: number;
  besi_10mm: number;
  besi_6mm: number;
  kerikil: number;
}

export interface TenagaKerja {
  jumlahTukang: number;
  upahPerHari: number;
}

export interface HouseProjectState {
  panjangBangunan: number;
  lebarBangunan: number;
  tinggiDinding: number;
  jumlahKamarTidur: number;
  jumlahKamarMandi: number;
  jumlahRuangTamu: number;
  
  fondasi: {
    jenis: 'batu_kali' | 'cakar_ayam';
    panjangTotal: number;
    tenagaKerja: TenagaKerja;
  };
  dinding: {
    jenis: 'hebel' | 'bata_merah' | 'batako';
    jumlahPintu: number;
    jumlahJendela: number;
    jumlahTitikKolom: number;
    tenagaKerja: TenagaKerja;
  };
  lantai: {
    jenis: 'keramik_40x40' | 'granit_60x60';
    tenagaKerja: TenagaKerja;
  };
  atap: {
    rangka: 'baja_ringan' | 'kayu';
    penutup: 'genteng_metal' | 'genteng_keramik' | 'genteng_beton' | 'genteng_tanah_liat' | 'spandek' | 'seng' | 'asbes';
    kemiringan: number;
    tenagaKerja: TenagaKerja;
  };
}
