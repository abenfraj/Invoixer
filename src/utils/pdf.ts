import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Quote, Client, User } from '../types';
import { calculateQuoteTotals, formatCurrency, formatDate, getUnitLabel } from './calculations';

export function generatePDF(quote: Quote, client: Client, user: User): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Colors - Using indigo theme
  const primaryColor: [number, number, number] = [79, 70, 229]; // indigo-600
  const textColor: [number, number, number] = [17, 24, 39]; // gray-900
  const mutedColor: [number, number, number] = [107, 114, 128]; // gray-500

  // Header Background with gradient effect
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 50, 'F');

  // Lighter overlay for depth
  doc.setFillColor(99, 102, 241); // indigo-500
  doc.rect(0, 0, pageWidth, 25, 'F');

  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(user.companyName, margin, yPos + 12);

  // Company Details
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`${user.email}  |  ${user.phone}`, margin, yPos + 20);

  // QUOTE Label
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('QUOTE', pageWidth - margin, yPos + 12, { align: 'right' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(quote.number, pageWidth - margin, yPos + 22, { align: 'right' });

  yPos = 65;

  // Bill To Section
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(margin, yPos - 5, (pageWidth - 2 * margin) / 2 - 10, 45, 3, 3, 'F');

  doc.setTextColor(...primaryColor);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO', margin + 10, yPos + 5);

  doc.setTextColor(...textColor);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(client.name, margin + 10, yPos + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text(client.email, margin + 10, yPos + 22);
  doc.text(client.address, margin + 10, yPos + 29);
  doc.text(`${client.zipCode} ${client.city}`, margin + 10, yPos + 36);

  // Quote Details Section
  const detailsX = pageWidth / 2 + 10;
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(detailsX, yPos - 5, (pageWidth - 2 * margin) / 2 - 10, 45, 3, 3, 'F');

  doc.setTextColor(...primaryColor);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('QUOTE DETAILS', detailsX + 10, yPos + 5);

  doc.setTextColor(...mutedColor);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Date:', detailsX + 10, yPos + 15);
  doc.text('Valid Until:', detailsX + 10, yPos + 24);
  doc.text('Status:', detailsX + 10, yPos + 33);

  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(formatDate(quote.createdDate), detailsX + 50, yPos + 15);
  doc.text(formatDate(quote.validUntil), detailsX + 50, yPos + 24);
  doc.text(quote.status.toUpperCase(), detailsX + 50, yPos + 33);

  yPos = 120;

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

  autoTable(doc, {
    startY: yPos,
    head: [['Description', 'Qty', 'Unit Price', 'Tax', 'Total']],
    body: tableData,
    margin: { left: margin, right: margin },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: 6,
    },
    bodyStyles: {
      textColor: [17, 24, 39],
      fontSize: 9,
      cellPadding: 5,
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 25, halign: 'center' },
      2: { cellWidth: 30, halign: 'right' },
      3: { cellWidth: 20, halign: 'center' },
      4: { cellWidth: 30, halign: 'right', fontStyle: 'bold' },
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251],
    },
    styles: {
      lineColor: [229, 231, 235],
      lineWidth: 0.5,
    },
  });

  // Get the final Y position after the table
  const finalY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  yPos = finalY + 15;

  // Totals Box
  const totals = calculateQuoteTotals(quote.lines);
  const totalsBoxWidth = 100;
  const totalsX = pageWidth - margin - totalsBoxWidth;

  doc.setFillColor(249, 250, 251);
  doc.roundedRect(totalsX, yPos - 5, totalsBoxWidth, 50, 3, 3, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text('Subtotal', totalsX + 10, yPos + 5);
  doc.setTextColor(...textColor);
  doc.text(formatCurrency(totals.subtotal), pageWidth - margin - 10, yPos + 5, { align: 'right' });

  let taxY = yPos + 5;
  totals.taxBreakdown.forEach((tax) => {
    taxY += 10;
    doc.setTextColor(...mutedColor);
    doc.text(`Tax (${tax.rate}%)`, totalsX + 10, taxY);
    doc.setTextColor(...textColor);
    doc.text(formatCurrency(tax.amount), pageWidth - margin - 10, taxY, { align: 'right' });
  });

  // Total line
  taxY += 8;
  doc.setDrawColor(200, 200, 200);
  doc.line(totalsX + 10, taxY, pageWidth - margin - 10, taxY);

  taxY += 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...textColor);
  doc.text('TOTAL', totalsX + 10, taxY);
  doc.setTextColor(...primaryColor);
  doc.text(formatCurrency(totals.total), pageWidth - margin - 10, taxY, { align: 'right' });

  // Notes & Terms
  yPos = taxY + 25;

  if (quote.notes) {
    doc.setTextColor(...primaryColor);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTES', margin, yPos);

    yPos += 8;
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const notesLines = doc.splitTextToSize(quote.notes, pageWidth - (2 * margin));
    doc.text(notesLines, margin, yPos);
    yPos += notesLines.length * 5 + 12;
  }

  if (quote.terms) {
    doc.setTextColor(...primaryColor);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('TERMS & CONDITIONS', margin, yPos);

    yPos += 8;
    doc.setTextColor(...mutedColor);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const termsLines = doc.splitTextToSize(quote.terms, pageWidth - (2 * margin));
    doc.text(termsLines, margin, yPos);
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20;

  // Footer line
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);

  doc.setTextColor(...mutedColor);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated by Invoixer`,
    margin,
    footerY
  );

  // Company address footer
  const addressLine = `${user.address}, ${user.zipCode} ${user.city}`;
  doc.text(addressLine, pageWidth - margin, footerY, { align: 'right' });

  // Save PDF
  doc.save(`${quote.number}.pdf`);
}
