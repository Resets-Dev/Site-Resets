import { contact } from '../config/site';

export const emailUrl = 'mailto:' + contact.email;

export function whatsappUrl(message?: string) {
  const url = 'https://wa.me/' + contact.whatsapp;
  return message ? url + '?text=' + encodeURIComponent(message) : url;
}
