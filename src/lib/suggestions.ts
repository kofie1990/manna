import { MENU_DATA, MenuItem } from './menuData';

/**
 * Subcategory → suggested subcategories that pair well with it.
 */
const PAIRINGS: Record<string, string[]> = {
  'Set Menus':          ['Beverages & Porridge', 'Egg Dishes'],
  'Beverages & Porridge':['Egg Dishes', 'Set Menus', 'Desserts'],
  'Egg Dishes':         ['Beverages & Porridge', 'Set Menus'],
  'Burgers':            ['Sides & Extras', 'Desserts', 'Soups'],
  'Shawarma & Wraps':   ['Sides & Extras', 'Salads', 'Beverages & Porridge'],
  'Pasta':              ['Salads', 'Desserts', 'Beverages & Porridge'],
  'Pizza':              ['Salads', 'Desserts', 'Beverages & Porridge'],
  'Desserts':           ['Beverages & Porridge', 'Burgers', 'Pasta'],
  'Seafood':            ['Sides & Extras', 'Soups', 'Salads'],
  'Chicken':            ['Sides & Extras', 'Salads', 'Soups'],
  'Platters':           ['Sides & Extras', 'Salads', 'Beverages & Porridge'],
  'Grills':             ['Sides & Extras', 'Salads', 'Soups'],
  'Ghanaian Dishes':    ['Soups', 'Sides & Extras', 'Salads'],
  'Sides & Extras':     ['Seafood', 'Chicken', 'Ghanaian Dishes', 'Grills'],
  'Soups':              ['Salads', 'Sides & Extras', 'Ghanaian Dishes'],
  'Salads':             ['Seafood', 'Chicken', 'Grills', 'Soups'],
};

export function getSuggestions(
  cartItems: { id: string; subcategory?: string; category?: string }[],
  limit = 4
): MenuItem[] {
  if (cartItems.length === 0) return [];

  const cartIds = new Set(cartItems.map((i) => i.id));

  // Collect all subcategories in the cart
  const cartSubs = new Set(
    cartItems.map((i) => (i as { subcategory?: string }).subcategory ?? i.category ?? '')
  );

  // Gather target subcategories from pairing map
  const targetSubs = new Set<string>();
  cartSubs.forEach((sub) => {
    (PAIRINGS[sub] ?? []).forEach((s) => targetSubs.add(s));
  });

  // Remove subcategories already in cart
  cartSubs.forEach((s) => targetSubs.delete(s));

  // Filter menu items: must be in a target subcategory and not already in cart
  const candidates = MENU_DATA.filter(
    (item) =>
      !cartIds.has(item.id) &&
      (targetSubs.has(item.subcategory ?? '') || targetSubs.has(item.category))
  );

  // Shuffle lightly to vary suggestions, then cap
  return candidates.sort(() => Math.random() - 0.48).slice(0, limit);
}
