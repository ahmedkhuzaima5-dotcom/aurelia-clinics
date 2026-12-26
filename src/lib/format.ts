export function formatPKR(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `PKR ${safe.toLocaleString('en-PK')}`;
}

export function formatPKRCompact(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  if (safe >= 1000) {
    const k = safe / 1000;
    const formatted = Number.isInteger(k) ? k.toString() : k.toFixed(1);
    return `PKR ${formatted}k`;
  }
  return `PKR ${safe}`;
}

export function formatPKRRange(min: number, max: number): string {
  return `${formatPKRCompact(min)} – ${formatPKRCompact(max)}`;
}

const CLINIC_WHATSAPP_NUMBER = '923001234567';

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${encoded}`;
}
