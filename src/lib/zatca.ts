import "server-only";
import QRCode from "qrcode";

/**
 * رمز QR للفاتورة الضريبية المبسطة وفق متطلبات هيئة الزكاة والضريبة والجمارك (المرحلة الأولى)
 * بصيغة TLV مُرمّزة Base64.
 */
export function zatcaTlv(fields: { seller: string; vatNumber: string; timestamp: Date; total: number; vat: number }) {
  const values = [
    fields.seller,
    fields.vatNumber,
    fields.timestamp.toISOString(),
    (fields.total / 100).toFixed(2),
    (fields.vat / 100).toFixed(2),
  ];
  const parts = values.map((v, i) => {
    const buf = Buffer.from(v, "utf8");
    return Buffer.concat([Buffer.from([i + 1, buf.length]), buf]);
  });
  return Buffer.concat(parts).toString("base64");
}

export async function zatcaQrSvg(fields: Parameters<typeof zatcaTlv>[0]) {
  return QRCode.toString(zatcaTlv(fields), { type: "svg", margin: 0, width: 128 });
}
