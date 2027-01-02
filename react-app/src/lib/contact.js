export const WHATSAPP_NUMBER = '919999200004';

export function whatsappLink(message) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const BRAND_WHATSAPP_MESSAGE = 'Hi, I want creators for my brand. My product is: ';
