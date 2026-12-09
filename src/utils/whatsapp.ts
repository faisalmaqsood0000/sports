import { CONTACT_INFO } from '../data/pricing';

export interface WhatsAppLinkOptions {
  source: string;
  message: string;
  details?: string[];
}

/**
 * Builds a contextual WhatsApp URL that always includes the website brand/domain,
 * the exact section/page where the button was triggered, and a relevant message.
 */
export function buildWhatsAppLink({ source, message, details }: WhatsAppLinkOptions): string {
  const lines = [
    `[${CONTACT_INFO.brandName} — britishsportsiptv.com]`,
    `Source: ${source}`,
    '',
    message,
  ];

  if (details && details.length > 0) {
    lines.push('', ...details.filter(Boolean));
  }

  return `${CONTACT_INFO.whatsappUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
}
