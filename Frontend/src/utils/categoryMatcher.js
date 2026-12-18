const normalizeToken = (val = '') =>
  String(val)
    .toLowerCase()
    .replace(/\b(gold|silver)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/s$/, '');

const resolveCanonicalGroup = (raw = '') => {
  const clean = normalizeToken(raw);
  if (!clean) return '';

  if (clean.includes('jhumka')) return 'jhumka';
  if (clean.includes('earring') || clean.includes('chandbali')) return 'earrings';
  if (clean.includes('mangalsutra')) return 'mangalsutra';
  if (clean.includes('nosepin') || clean.includes('nath')) return 'nose-pins';
  if (clean.includes('necklace') || clean.includes('choker') || clean.includes('haar')) return 'necklaces';
  if (clean.includes('ring') || clean.includes('solitaire')) return 'rings';
  if (clean.includes('kada')) return 'kada';
  if (clean.includes('bangle')) return 'bangles';
  if (clean.includes('bracelet')) return 'bracelets';
  if (clean.includes('chain')) return 'chains';
  if (clean.includes('pendant')) return 'pendants';
  if (clean.includes('bridal')) return 'bridal';
  if (clean.includes('payal')) return 'payal';
  if (clean.includes('anklet')) return 'anklets';
  if (clean.includes('bichhiya')) return 'bichhiya';
  if (clean.includes('coin')) return 'silver-coins';
  if (clean.includes('idol')) return 'idols';
  if (clean.includes('pooja')) return 'pooja-items';
  if (clean.includes('utensil')) return 'silver-utensils';
  if (clean.includes('gift')) return 'silver-gifts';
  return clean;
};

/**
 * Strictly match a product against a selected category label/slug without
 * false-positive substring overlaps (e.g. empty slug matching everything).
 */
export const matchesSelectedCategory = (product, selectedCategory) => {
  if (!selectedCategory || selectedCategory === 'All') return true;

  const targetGroup = resolveCanonicalGroup(selectedCategory);
  if (!targetGroup) return true;

  const pGroup = resolveCanonicalGroup(product?.category || '');
  const pSubGroup = product?.categorySlug && product.categorySlug !== product.category
    ? resolveCanonicalGroup(product.categorySlug)
    : '';
  const pNameLower = (product?.name || '').toLowerCase();

  if (pGroup === targetGroup || (pSubGroup && pSubGroup === targetGroup)) {
    return true;
  }

  // Handle intentional parent/child jewellery groupings
  if (targetGroup === 'kada') {
    return pGroup === 'bangles' && pNameLower.includes('kada');
  }
  if (targetGroup === 'bangles') {
    return pGroup === 'kada';
  }
  if (targetGroup === 'jhumka') {
    return pGroup === 'earrings' && pNameLower.includes('jhumka');
  }
  if (targetGroup === 'earrings') {
    return pGroup === 'jhumka';
  }
  if (targetGroup === 'payal') {
    return pGroup === 'anklets' || pNameLower.includes('payal');
  }
  if (targetGroup === 'anklets') {
    return pGroup === 'payal';
  }
  if (targetGroup === 'silver-coins') {
    return pGroup === 'idols' && pNameLower.includes('coin');
  }

  return false;
};

/**
 * Infer a canonical category ID from a jewellery piece's title (for Admin UX & mismatch guard).
 */
export const inferCategoryFromName = (name = '') => {
  const n = String(name).toLowerCase().trim();
  if (!n) return '';

  if (n.includes('jhumka')) return 'jhumka';
  if (n.includes('earring') || n.includes('chandbali') || n.includes('top ') || n.includes('tops')) return 'earrings';
  if (n.includes('mangalsutra')) return 'mangalsutra';
  if (n.includes('nose pin') || n.includes('nosepin') || n.includes('nath')) return 'nose-pins';
  if (n.includes('necklace') || n.includes('choker') || n.includes('chokar') || n.includes('haar')) return 'necklaces';
  if (n.includes('ring') || n.includes('solitaire') || n.includes('angoothi')) return 'rings';
  if (n.includes('kada')) return 'kada';
  if (n.includes('bangle') || n.includes('chudi') || n.includes('patla')) return 'bangles';
  if (n.includes('bracelet')) return 'bracelets';
  if (n.includes('chain')) return 'chains';
  if (n.includes('pendant') || n.includes('locket')) return 'pendants';
  if (n.includes('bridal')) return 'bridal';
  if (n.includes('payal') || n.includes('anklet')) return 'payal';
  if (n.includes('bichhiya')) return 'bichhiya';
  if (n.includes('coin')) return 'silver-coins';
  if (n.includes('idol') || n.includes('murti')) return 'idols';
  if (n.includes('pooja') || n.includes('thali') || n.includes('diya')) return 'pooja-items';
  return '';
};
