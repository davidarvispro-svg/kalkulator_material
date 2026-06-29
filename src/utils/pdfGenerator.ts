import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateRABHousePDF = (
  data: {
    panjang: number;
    lebar: number;
    tinggiDinding: number;
    fondasiMat: number;
    fondasiTukang: number;
    dindingMat: number;
    dindingTukang: number;
    lantaiMat: number;
    lantaiTukang: number;
    atapMat: number;
    atapTukang: number;
    total: number;
  }
) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text('Rencana Anggaran Biaya (RAB)', 14, 22);

  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(`Proyek: Pembangunan Rumah Standar`, 14, 30);
  doc.text(`Dimensi: ${data.panjang}m x ${data.lebar}m (Tinggi Dinding: ${data.tinggiDinding}m)`, 14, 36);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, 14, 42);

  // Table Data
  const tableData = [
    ['Pekerjaan Fondasi', `Rp ${data.fondasiMat.toLocaleString('id-ID')}`, `Rp ${data.fondasiTukang.toLocaleString('id-ID')}`, `Rp ${(data.fondasiMat + data.fondasiTukang).toLocaleString('id-ID')}`],
    ['Pekerjaan Dinding & Kolom', `Rp ${data.dindingMat.toLocaleString('id-ID')}`, `Rp ${data.dindingTukang.toLocaleString('id-ID')}`, `Rp ${(data.dindingMat + data.dindingTukang).toLocaleString('id-ID')}`],
    ['Pekerjaan Lantai', `Rp ${data.lantaiMat.toLocaleString('id-ID')}`, `Rp ${data.lantaiTukang.toLocaleString('id-ID')}`, `Rp ${(data.lantaiMat + data.lantaiTukang).toLocaleString('id-ID')}`],
    ['Pekerjaan Atap', `Rp ${data.atapMat.toLocaleString('id-ID')}`, `Rp ${data.atapTukang.toLocaleString('id-ID')}`, `Rp ${(data.atapMat + data.atapTukang).toLocaleString('id-ID')}`],
  ];

  autoTable(doc, {
    startY: 50,
    head: [['Tahap Pekerjaan', 'Biaya Material', 'Biaya Tukang', 'Subtotal']],
    body: tableData,
    foot: [['GRAND TOTAL', '', '', `Rp ${data.total.toLocaleString('id-ID')}`]],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], textColor: 255 }, // blue-600
    footStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 60 },
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right', fontStyle: 'bold' },
    },
  });

  // Save the PDF
  doc.save('RAB_Rumah_Standar.pdf');
};

export const generateRABShedPDF = (
  data: {
    panjang: number;
    lebar: number;
    tinggiTiang: number;
    biayaMaterial: number;
    biayaTukang: number;
    total: number;
    tiang: string;
    atap: string;
  }
) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text('Rencana Anggaran Biaya (RAB)', 14, 22);

  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(`Proyek: Konstruksi Kandang / Gudang Sederhana`, 14, 30);
  doc.text(`Dimensi: ${data.panjang}m x ${data.lebar}m (Tinggi: ${data.tinggiTiang}m)`, 14, 36);
  doc.text(`Spesifikasi: Tiang ${data.tiang.replace('_', ' ').toUpperCase()} | Atap ${data.atap.toUpperCase()}`, 14, 42);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, 14, 48);

  // Table Data
  const tableData = [
    ['Total Kebutuhan Material', `Rp ${data.biayaMaterial.toLocaleString('id-ID')}`],
    ['Total Upah Tukang', `Rp ${data.biayaTukang.toLocaleString('id-ID')}`],
  ];

  autoTable(doc, {
    startY: 56,
    head: [['Deskripsi', 'Total Biaya']],
    body: tableData,
    foot: [['GRAND TOTAL', `Rp ${data.total.toLocaleString('id-ID')}`]],
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129], textColor: 255 }, // emerald-500
    footStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 100 },
      1: { halign: 'right', fontStyle: 'bold' },
    },
  });

  // Save the PDF
  doc.save('RAB_Konstruksi_Sederhana.pdf');
};
