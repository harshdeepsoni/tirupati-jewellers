import { DEMO_RATES } from '../data/rates';

// Configurable business contact for Tirupati Jewellers
export const STORE_CONTACT = {
  phoneDisplay: "+91 99283 21236",
  phoneRaw: "919928321236",
  email: "tirupatijewellers45@gmail.com",
  instagram: "https://www.instagram.com/tirupati__jewellers.1?dmpr=MXhxaDFjM3Z4ZmZxdQ==",
  address: "Tirupati Jewellers, Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701",
  timings: "Monday - Sunday: 09:00 AM to 07:00 PM",
};

/**
 * Safely resolve relative uploaded images to the live backend server
 */
export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    const backendBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
    return `${backendBase}${trimmed}`;
  }
  return trimmed;
};

/**
 * Format number to Indian Currency string (₹)
 */
export const formatINR = (amount) => {
  if (isNaN(amount) || amount === null || amount === undefined) return "₹0";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

/**
 * Reusable Price Calculator
 * Works with demo rates and seamlessly connects to live rates in the future.
 */
export const calculateJewelleryPrice = ({
  metal = 'Gold', // 'Gold' | 'Silver'
  purity = '22K', // '24K' | '22K' | '18K' | '999' | '925'
  weightInGrams = 10,
  makingChargePercent = 12, // percentage of metal value
  additionalCharges = 0,    // stone, enamel, certification charges
  gstPercent = 3,           // standard jewellery GST is 3%
  customRatePerGram = null
}) => {
  const weight = Math.max(0, parseFloat(weightInGrams) || 0);
  const makingPercent = Math.max(0, parseFloat(makingChargePercent) || 0);
  const extraCharges = Math.max(0, parseFloat(additionalCharges) || 0);

  // Determine rate per gram
  let ratePerGram = customRatePerGram;
  if (!ratePerGram) {
    if (metal === 'Gold') {
      ratePerGram = DEMO_RATES.gold[purity]?.ratePerGram || DEMO_RATES.gold['22K'].ratePerGram;
    } else {
      ratePerGram = DEMO_RATES.silver[purity]?.ratePerGram || DEMO_RATES.silver['925'].ratePerGram;
    }
  }

  // Pure metal value
  const metalValue = Math.round(weight * ratePerGram);

  // Making charges
  const makingCharges = Math.round((metalValue * makingPercent) / 100);

  // Subtotal before tax
  const subtotal = metalValue + makingCharges + extraCharges;

  // 3% GST
  const gstAmount = Math.round((subtotal * gstPercent) / 100);

  // Final Estimated Total
  const totalEstimatedPrice = subtotal + gstAmount;

  return {
    metal,
    purity,
    weightInGrams: weight,
    ratePerGram,
    metalValue,
    makingCharges,
    makingChargePercent: makingPercent,
    additionalCharges: extraCharges,
    subtotal,
    gstPercent,
    gstAmount,
    totalEstimatedPrice,
    disclaimer: "Estimated price only. Final price will be confirmed by Tirupati Jewellers upon order verification."
  };
};

/**
 * Generate WhatsApp enquiry message URL for a product
 */
export const generateProductWhatsAppUrl = (product, currentUrl = window.location.href) => {
  const text = encodeURIComponent(
    `Hello Tirupati Jewellers,

I am interested in acquiring this exquisite jewellery piece:
• Product Name: ${product.name}
• Product ID: ${product.id}
• Metal: ${product.metal} (${product.purity})
• Approx Weight: ${product.weight}g
• Estimated Price: ${formatINR(product.price)}
• Product Link: ${currentUrl}

Please provide further details on availability and custom sizing.`
  );

  return `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${text}`;
};

/**
 * Generate WhatsApp message URL for custom price calculation estimate
 */
export const generateEstimateWhatsAppUrl = (calcResult) => {
  const text = encodeURIComponent(
    `Hello Tirupati Jewellers,

I calculated a jewellery estimate on your website and would like to place an enquiry:
• Metal: ${calcResult.metal} (${calcResult.purity})
• Weight: ${calcResult.weightInGrams} grams
• Metal Rate: ${formatINR(calcResult.ratePerGram)}/g (${formatINR(calcResult.ratePerGram * 10)}/10g)
• Making Charges (${calcResult.makingChargePercent}%): ${formatINR(calcResult.makingCharges)}
• Applicable GST (${calcResult.gstPercent}%): ${formatINR(calcResult.gstAmount)}
• Estimated Total: ${formatINR(calcResult.totalEstimatedPrice)}

Kindly confirm current showroom pricing and availability.`
  );

  return `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${text}`;
};
