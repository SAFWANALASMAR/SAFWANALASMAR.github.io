// Price wording, shared by the pages (server) and the order form (browser).
export type PriceLang = 'ar' | 'en';

export function priceLabel(price: number, lang: PriceLang) {
  const n = price.toLocaleString('en-US');
  if (lang === 'en') return `SAR ${n}`;
  const tail = price % 100;
  return `${n} ${tail >= 3 && tail <= 10 ? 'ريالات' : tail === 0 ? 'ريال' : 'ريالاً'}`;
}

/** "1,420 ريالاً + 350 ريالاً شهرياً": what is paid once, then what repeats every month. */
export function totalLabel(once: number, monthly: number, lang: PriceLang, monthlyWord: string) {
  return [once && priceLabel(once, lang), monthly && `${priceLabel(monthly, lang)} ${monthlyWord}`].filter(Boolean).join(' + ');
}
