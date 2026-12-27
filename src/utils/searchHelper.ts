import { Business } from '../types';
import { CATEGORIES } from '../data/categories';

/**
 * Normalizes Persian and Arabic text for intelligent typo-tolerant search
 * Handles Yeh, Kaf, Heh, Tanween, Hamza, half-space (ZWNJ), and whitespace.
 */
export function normalizePersianText(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    // Standardize Arabic Yeh and variants to Persian Ye
    .replace(/[\u064A\u0649\u06CC]/g, 'ی')
    // Standardize Arabic Kaf to Persian Ke
    .replace(/[\u0643\u06A9]/g, 'ک')
    // Standardize Yeh with Hamza above (ئ) -> ی
    .replace(/[\u0626]/g, 'ی')
    // Standardize Alef with Hamza / Madda (آ, أ, إ, ٱ) -> ا
    .replace(/[\u0622\u0623\u0625\u0671]/g, 'ا')
    // Standardize Teh Marbuta (ة) -> ه
    .replace(/[\u0629]/g, 'ه')
    // Standardize Waw with Hamza (ؤ) -> و
    .replace(/[\u0624]/g, 'و')
    // Remove vowels & diacritics (Tanween, Harakat, Tashdeed, Sukun)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Remove Kashida / Tatweel
    .replace(/\u0640/g, '')
    // Replace half-spaces (ZWNJ \u200C, \u200B) with standard space
    .replace(/[\u200C\u200B]/g, ' ')
    // Normalize Persian/Arabic digits to standard Latin digits
    .replace(/[۰٠]/g, '0')
    .replace(/[۱١]/g, '1')
    .replace(/[۲٢]/g, '2')
    .replace(/[۳٣]/g, '3')
    .replace(/[۴٤]/g, '4')
    .replace(/[۵٥]/g, '5')
    .replace(/[۶٦]/g, '6')
    .replace(/[۷٧]/g, '7')
    .replace(/[۸٨]/g, '8')
    .replace(/[۹٩]/g, '9')
    // Normalize punctuation & symbols to space
    .replace(/[ـ\-_،,.:;!؟?()[\]{}"'«»/\\|+*#~`^]/g, ' ')
    // Collapse multiple spaces to single space
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Local Azerbaijani and Persian common synonyms and aliases in Meshginshahr
 */
const SYNONYMS_MAP: Record<string, string[]> = {
  'سبلان': ['ساوالان'],
  'ساوالان': ['سبلان'],
  'خیاو': ['خیاب', 'مشگین', 'مشگین شهر'],
  'خیاب': ['خیاو', 'مشگین', 'مشگین شهر'],
  'یئری': ['یری', 'شهریئری', 'شهریری'],
  'یری': ['یئری', 'شهریئری', 'شهریری'],
  'شهریئری': ['شهر یئری', 'شهر یری', 'شهریری'],
  'شهریری': ['شهر یئری', 'شهر یری', 'شهریئری'],
  'ابدرمانی': ['ابگرم', 'چشمه'],
  'ابگرم': ['ابدرمانی', 'چشمه'],
  'پزشک': ['دکتر', 'مطب', 'درمانگاه', 'کلینیک'],
  'دکتر': ['پزشک', 'مطب', 'درمانگاه', 'کلینیک'],
  'کباب': ['کبابی', 'چنجه', 'کوبیده', 'رستوران'],
  'کبابی': ['کباب', 'رستوران'],
  'هتل': ['اقامتگاه', 'بوم گردی', 'سوئیت', 'اکوکمپ'],
  'اقامتگاه': ['هتل', 'بوم گردی', 'سوئیت', 'اکوکمپ'],
  'داروخانه': ['دارو'],
  'پل': ['پل معلق'],
  'معلق': ['پل معلق'],
  'حیدر': ['شیخ حیدر', 'بقعه']
};

/**
 * Calculates Levenshtein distance for typo tolerance
 */
function levenshteinDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Intelligent multi-tier search engine that ranks results by true relevance
 */
export function searchBusinesses(
  businesses: Business[],
  query: string,
  selectedCategorySlug?: string
): Business[] {
  let list = businesses;

  if (selectedCategorySlug && selectedCategorySlug !== 'all') {
    const targetCat = CATEGORIES.find(c => c.slug === selectedCategorySlug || c.id === selectedCategorySlug || c.name === selectedCategorySlug);
    const targetId = targetCat ? targetCat.id : selectedCategorySlug;
    const targetSlug = targetCat ? targetCat.slug : selectedCategorySlug;
    const targetName = targetCat ? targetCat.name : '';

    list = list.filter(b => 
      b.categoryId === targetId ||
      b.categoryId === targetSlug ||
      b.categoryId === selectedCategorySlug ||
      b.categorySlug === targetSlug ||
      (targetName && b.categoryName === targetName)
    );
  }

  const rawNormalizedQuery = normalizePersianText(query);
  if (!rawNormalizedQuery) {
    return list;
  }

  const queryClean = rawNormalizedQuery.replace(/\s+/g, '');
  const rawTokens = rawNormalizedQuery.split(' ').filter(Boolean);

  // Expand tokens with recognized synonyms
  const queryTokensSet = new Set<string>(rawTokens);
  rawTokens.forEach(t => {
    if (SYNONYMS_MAP[t]) {
      SYNONYMS_MAP[t].forEach(syn => queryTokensSet.add(normalizePersianText(syn)));
    }
  });
  const allQueryTokens = Array.from(queryTokensSet);

  const scoredResults: { business: Business; score: number }[] = [];

  for (const business of list) {
    let score = 0;

    const normName = normalizePersianText(business.name);
    const normNameClean = normName.replace(/\s+/g, '');
    const normCategory = normalizePersianText(business.categoryName);
    const normAddress = normalizePersianText(business.address);
    const normNeighborhood = normalizePersianText(business.neighborhood);
    const normDesc = normalizePersianText(business.description);
    const normFeatures = normalizePersianText(business.features.join(' '));
    const normManager = normalizePersianText(business.managerName || '');

    // 1. Exact Name Match
    if (normName === rawNormalizedQuery) {
      score += 10000;
    } 
    // 2. Name Starts With Query
    else if (normName.startsWith(rawNormalizedQuery)) {
      score += 6000;
    } 
    // 3. Name Contains Query Phrase
    else if (normName.includes(rawNormalizedQuery)) {
      score += 4500;
    }
    // 4. Space-collapsed matching (e.g. "شهریئری" vs "شهر یئری")
    else if (normNameClean.includes(queryClean)) {
      score += 4000;
    }

    // 5. Multi-Word Token Matching in Name
    let tokensFoundInName = 0;
    for (const token of rawTokens) {
      if (normName.includes(token) || normNameClean.includes(token)) {
        tokensFoundInName++;
        score += 800;
      } else {
        // Typo tolerance in name words
        const nameWords = normName.split(' ');
        for (const w of nameWords) {
          if (w.length >= 4 && token.length >= 4 && levenshteinDistance(w, token) <= 1) {
            tokensFoundInName++;
            score += 500;
            break;
          }
        }
      }
    }

    // All original words present in name
    if (rawTokens.length > 1 && tokensFoundInName === rawTokens.length) {
      score += 3000;
    }

    // 6. Category Matching
    if (normCategory === rawNormalizedQuery) {
      score += 2500;
    } else if (normCategory.includes(rawNormalizedQuery)) {
      score += 1500;
    }
    for (const token of rawTokens) {
      if (normCategory.includes(token)) score += 300;
    }

    // 7. Neighborhood & Address Matching
    if (normNeighborhood.includes(rawNormalizedQuery)) {
      score += 1000;
    }
    for (const token of rawTokens) {
      if (normNeighborhood.includes(token)) score += 200;
      if (normAddress.includes(token)) score += 100;
    }

    // 8. Description & Features & Manager Matching
    if (normDesc.includes(rawNormalizedQuery)) {
      score += 600;
    }
    for (const token of rawTokens) {
      if (normDesc.includes(token)) score += 80;
      if (normFeatures.includes(token)) score += 120;
      if (normManager.includes(token)) score += 300;
    }

    // 9. Synonym Token Boost
    for (const token of allQueryTokens) {
      if (!rawTokens.includes(token)) {
        if (normName.includes(token)) score += 400;
        if (normCategory.includes(token)) score += 200;
      }
    }

    // Only include if there is genuine relevance (score > 0)
    if (score > 0) {
      // Subtle boost for verified businesses
      if (business.isVerified) score += 10;
      scoredResults.push({ business, score });
    }
  }

  // Sort strictly by relevance score descending
  scoredResults.sort((a, b) => b.score - a.score);

  return scoredResults.map(item => item.business);
}
