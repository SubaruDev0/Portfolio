import es from './es';
import en from './en';
import pt from './pt';
import ja from './ja';
import type { Dictionary } from './types';
import type { Locale } from '@/types';

export type { Dictionary } from './types';

export const dictionaries: Record<Locale, Dictionary> = {
  es,
  en,
  pt,
  ja,
};
