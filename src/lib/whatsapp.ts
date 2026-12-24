import { SITE_CONTENT, type ContactSettings } from '@/data/site-content';

export function buildWhatsAppUrl(
  message?: string,
  contact: ContactSettings = SITE_CONTENT.contact
): string | null {
  const number = contact.whatsappNumber;
  if (!number) return null;
  const text = encodeURIComponent(message ?? contact.whatsappDefaultMsg);
  return `https://wa.me/${number}?text=${text}`;
}
