import { Business } from '../types';

/**
 * Normalizes Persian and Arabic text for intelligent typo-tolerant search
 * Handles Yeh, Kaf, Heh, Tanween, half-space (ZWNJ), and whitespace.
 */
export function normalizePersianText(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    // Standardize Arabic Yeh to Persian Ye
    .replace(/[\u064A\u0649\u06CC]/g, 'ی')
    // Standardize Arabic Kaf to Persian Ke
    .replace(/[\u0643\u06A9]/g, 'ک')
    // Standardize Alef with Hamza / Madda
    .replace(/[\u0622\u0623\u0625]/g, 'ا')
    // Standardize Teh Marbuta
    .replace(/[\u0629]/g, 'ه')
    // Remove vowels & diacritics (Tanween, Harakat)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Replace half-spaces (ZWNJ) with space for flexible word boundaries
    .replace(/\u200C/g, ' ')
    // Normalize punctuation & excessive whitespace
    .replace(/[ـ\-_،,.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchBusinesses(
  businesses: Business[],
  query: string,
  selectedCategorySlug?: string
): Business[] {
  let list = businesses;

  if (selectedCategorySlug && selectedCategorySlug !== 'all') {
    list = list.filter(b => b.categoryId === selectedCategorySlug || b.slug.includes(selectedCategorySlug));
  }

  const normalizedQuery = normalizePersianText(query);
  if (!normalizedQuery) {
    return list;
  }

  const queryTokens = normalizedQuery.split(' ').filter(Boolean);

  return list.filter(business => {
    // Searchable corpus
    const corpus = normalizePersianText(
      [
        business.name,
        business.categoryName,
        business.neighborhood,
        business.address,
        business.description,
        business.managerName || '',
        business.features.join(' '),
      ].join(' ')
    );

    // All query tokens must match somewhere in corpus
    return queryTokens.every(token => corpus.includes(token));
  });
}
