import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { Quote, Client, User } from '../types';
import { calculateQuoteTotals, formatCurrency, formatDate, getUnitLabel } from './calculations';

// Extend jsPDF types
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: unknown) => jsPDF;
    lastAutoTable: { finalY: number };
  }
}

export function generatePDF(quote: Quote, client: Client, user: User): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Colors
  const primaryColor: [number, number, number] = [37, 99, 235]; // primary-600
  const textColor: [number, number, number] = [17, 24, 39]; // gray-900
  const mutedColor: [number, number, number] = [107, 114, 128]; // gray-500

  // Header Background
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(user.companyName, margin, yPos + 8);

  // Company Details
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(user.email, margin, yPos + 16);
  doc.text(user.phone, margin, yPos + 22);

  // QUOTE Label
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('QUOTE', pageWidth - margin, yPos + 8, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.number, pageWidth - margin, yPos + 16, { align: 'right' });

  yPos = 55;

  // Bill To Section
  doc.setTextColor(...mutedColor);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO', margin, yPos);

  doc.setTextColor(...textColor);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(client.name, margin, yPos + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(client.email, margin, yPos + 14);
  doc.text(client.address, margin, yPos + 21);
  doc.text(`${client.zipCode} ${client.city}`, margin, yPos + 28);

  // Quote Details Section
  const detailsX = pageWidth - margin - 60;
  doc.setTextColor(...mutedColor);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('QUOTE DATE', detailsX, yPos);
  doc.text('VALID UNTIL', detailsX, yPos + 18);

  doc.setTextColor(...textColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDate(quote.createdDate), detailsX, yPos + 7);
  doc.text(formatDate(quote.validUntil), detailsX, yPos + 25);

  yPos = 100;

  // Line Items Table
  const tableData = quote.lines.map((line) => {
    const lineSubtotal = line.quantity * line.unitPrice;
    const discount = line.discount ? lineSubtotal * (line.discount / 100) : 0;
    const total = lineSubtotal - discount;

    return [
      line.description + (line.details ? `\n${line.details}` : ''),
      `${line.quantity} ${getUnitLabel(line.unit)}`,
      formatCurrency(line.unitPrice),
      `${line.taxRate}%`,
      formatCurrency(total),
    ];
  });

  doc.autoTable({
    startY: yPos,
    head: [['Description', 'Qty', 'Price', 'Tax', 'Total']],
    body: tableData,
    margin: { left: margin, right: margin },
    headStyles: {
      fillColor: [249, 250, 251],
      textColor: [107, 114, 128],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      textColor: [17, 24, 39],
      fontSize: 10,
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 30, halign: 'right' },
      2: { cellWidth: 30, halign: 'right' },
      3: { cellWidth: 20, halign: 'right' },
      4: { cellWidth: 30, halign: 'right' },
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251],
    },
  });

  yPos = doc.lastAutoTable.finalY + 10;

  // Totals
  const totals = calculateQuoteTotals(quote.lines);
  const totalsX = pageWidth - margin - 80;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text('Subtotal', totalsX, yPos);
  doc.setTextColor(...textColor);
  doc.text(formatCurrency(totals.subtotal), pageWidth - margin, yPos, { align: 'right' });

  totals.taxBreakdown.forEach((tax) => {
    yPos += 7;
    doc.setTextColor(...mutedColor);
    doc.text(`Tax (${tax.rate}%)`, totalsX, yPos);
    doc.setTextColor(...textColor);
    doc.text(formatCurrency(tax.amount), pageWidth - margin, yPos, { align: 'right' });
  });

  yPos += 10;
  doc.setDrawColor(200, 200, 200);
  doc.line(totalsX, yPos, pageWidth - margin, yPos);

  yPos += 8;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...textColor);
  doc.text('Total', totalsX, yPos);
  doc.setTextColor(...primaryColor);
  doc.text(formatCurrency(totals.total), pageWidth - margin, yPos, { align: 'right' });

  // Notes & Terms
  yPos += 20;

  if (quote.notes) {
    doc.setTextColor(...mutedColor);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTES', margin, yPos);

    yPos += 6;
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const notesLines = doc.splitTextToSize(quote.notes, pageWidth - (2 * margin));
    doc.text(notesLines, margin, yPos);
    yPos += notesLines.length * 5 + 10;
  }

  if (quote.terms) {
    doc.setTextColor(...mutedColor);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('TERMS & CONDITIONS', margin, yPos);

    yPos += 6;
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const termsLines = doc.splitTextToSize(quote.terms, pageWidth - (2 * margin));
    doc.text(termsLines, margin, yPos);
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setTextColor(...mutedColor);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated by Invoixer • ${user.companyName}`,
    pageWidth / 2,
    footerY,
    { align: 'center' }
  );

  // Company address footer
  const addressLine = `${user.address}, ${user.zipCode} ${user.city}`;
  doc.text(addressLine, pageWidth / 2, footerY + 5, { align: 'center' });

  // Save PDF
  doc.save(`${quote.number}.pdf`);
}
