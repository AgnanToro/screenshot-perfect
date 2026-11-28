import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { itemsOf, rupiah, dateLabel, type Order, type Settings } from "./model";
export async function downloadReceipt(order: Order, settings: Settings, pickup = false) {
  const doc = new jsPDF();
  let y = 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text("SCHIZO", 20, y);
  doc.setFontSize(9);
  doc.text("SCREENPRINTING STUDIO", 20, y + 7);
  y += 24;
  doc.setFontSize(15);
  doc.text(pickup ? "BUKTI PENGAMBILAN" : "STRUK DIGITAL", 20, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  y += 10;
  for (const line of [
    order.order_number,
    dateLabel(order.created_at),
    `Pelanggan: ${order.customer_name}`,
    `WhatsApp: ${order.whatsapp}`,
    `Pembayaran: ${order.payment_status}`,
    `Metode: Transfer ${settings.bank}`,
    order.verified_at ? `Verifikasi: ${dateLabel(order.verified_at)}` : "",
  ]) {
    if (line) {
      doc.text(line, 20, y);
      y += 7;
    }
  }
  y += 6;
  for (const item of itemsOf(order.items)) {
    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.text(`${item.name} - ${item.quantity} pcs`, 20, y);
    doc.setFont("helvetica", "normal");
    y += 7;
    const spec = [item.variant, ...Object.values(item.specs)].filter(Boolean).join(" / ");
    const lines: string[] = doc.splitTextToSize(spec, 170);
    doc.text(lines, 20, y);
    y += lines.length * 5 + 4;
    doc.text(`${rupiah(item.price)}/pcs + varian ${rupiah(item.extra)}/pcs`, 20, y);
    y += 10;
  }
  for (const [label, val] of [
    ["Subtotal produk", order.subtotal],
    ["Tambahan varian", order.extras],
    ["Ongkir", order.shipping],
    ["TOTAL", order.total],
  ] as const) {
    doc.text(label, 20, y);
    doc.text(rupiah(val), 185, y, { align: "right" });
    y += 8;
  }
  if (pickup && order.pickup_token) {
    const qr = await QRCode.toDataURL(order.pickup_token, { width: 240 });
    if (y > 200) {
      doc.addPage();
      y = 20;
    }
    doc.addImage(qr, "PNG", 20, y, 45, 45);
    doc.setFontSize(8);
    doc.text("Kode pengambilan sekali pakai:", 70, y + 12);
    doc.text(order.pickup_token, 70, y + 20);
    y += 53;
  }
  if (y > 240) {
    doc.addPage();
    y = 20;
  }
  doc.setFontSize(9);
  doc.text(doc.splitTextToSize(settings.address, 170), 20, y + 5);
  doc.text(`WhatsApp: ${settings.whatsapp}`, 20, y + 22);
  doc.text("Terima kasih telah membuat karya bersama Schizo.", 20, y + 31);
  doc.save(`${order.order_number}${pickup ? "-pengambilan" : ""}.pdf`);
}
