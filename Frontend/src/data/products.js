// Live Products Catalogue for Tirupati Jewellers
// All items are now dynamically loaded from the real MongoDB database via the Admin Panel.

export const PRODUCTS = [];

export const getFeaturedProducts = () => PRODUCTS.filter(p => p.isFeatured);
export const getNewArrivals = () => PRODUCTS.filter(p => p.isNewArrival);
export const getBestSellers = () => PRODUCTS.filter(p => p.isBestSeller);
export const getGoldProducts = () => PRODUCTS.filter(p => p.metal === "Gold");
export const getSilverProducts = () => PRODUCTS.filter(p => p.metal === "Silver");
export const getProductById = (id) => PRODUCTS.find(p => p.id === id);
