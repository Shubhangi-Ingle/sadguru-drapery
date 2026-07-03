import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function dateOnly(dateStr) {
  return dateStr ? dateStr.slice(0, 10) : '';
}

export function generateInvoicePDF(bill) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // ---- Logo placeholder ----
  // Once you have a real logo image (as base64), replace this block with:
  // doc.addImage(logoBase64, 'PNG', 40, 30, 60, 60);
  doc.setDrawColor(200);
  doc.rect(40, 30, 60, 60);
  doc.setFontSize(7);
  doc.setTextColor(150);
  doc.text('LOGO', 58, 65);

  // ---- Shop header ----
  doc.setTextColor(20, 40, 40);
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('Sadguru Drapery', pageWidth / 2, 55, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(90);
  doc.text('Costume Rentals - Invoice', pageWidth / 2, 72, { align: 'center' });

  doc.setDrawColor(220);
  doc.line(40, 100, pageWidth - 40, 100);

  // ---- Invoice meta ----
  doc.setTextColor(30);
  doc.setFontSize(11);
  doc.text(`Invoice #${bill.invoice_no}`, 40, 120);
  doc.text(`Date: ${dateOnly(bill.out_date)}`, pageWidth - 40, 120, { align: 'right' });

  doc.text(`Customer: ${bill.customer_name}`, 40, 138);
  if (bill.phone) doc.text(`Phone: ${bill.phone}`, pageWidth - 40, 138, { align: 'right' });

  doc.setFont(undefined, 'bold');
  doc.text(`Rented On: ${dateOnly(bill.out_date)}`, 40, 156);
  doc.setTextColor(150, 30, 30);
  doc.text(`Return By: ${dateOnly(bill.return_date)}`, pageWidth - 40, 156, { align: 'right' });
  doc.setTextColor(30);
  doc.setFont(undefined, 'normal');
  // ---- Items table ----
  const days = Math.max(1, Math.round(
    (new Date(dateOnly(bill.return_date)) - new Date(dateOnly(bill.out_date))) / (1000 * 60 * 60 * 24)
  ));

  const rows = bill.items.map(i => {
    const name = i.name || i.item_name;
    const qty = i.qty;
    const rate = Number(i.rate);
    return [name, qty, `Rs. ${rate}`, `Rs. ${rate * qty * days}`];
  });

  autoTable(doc, {
    startY: 175,
    head: [['Item', 'Qty', 'Rate/day', 'Amount']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [31, 75, 76] },
    styles: { fontSize: 10 },
    margin: { left: 40, right: 40 },
  });

  const finalY = doc.lastAutoTable.finalY + 20;

  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text(`Total (${days} day${days !== 1 ? 's' : ''}): Rs. ${bill.total}`, pageWidth - 40, finalY, { align: 'right' });

  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(150, 90, 20);
  doc.text(
    `Return by: ${dateOnly(bill.return_date)} - late returns attract additional charges.`,
    40, finalY + 30
  );

  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('Thank you for choosing Sadguru Drapery.', pageWidth / 2, finalY + 60, { align: 'center' });

  doc.save(`Invoice-${bill.invoice_no}-${bill.customer_name.replace(/\s+/g, '_')}.pdf`);
}