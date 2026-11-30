import { DEMO_RATES } from '../data/rates';

// Configurable placeholder business contact
export const STORE_CONTACT = {
  phoneDisplay: "+91 98765 43210", // Placeholder number
  phoneRaw: "919876543210",        // Placeholder for wa.me links
  email: "contact@tirupatijewellers.demo",
  instagram: "https://instagram.com/tirupatijewellers",
  address: "Main Showroom, Jewellers Market, Heritage Road, City - 302001 (Placeholder Showroom Address)",
  timings: "Monday - Sunday: 10:30 AM to 08:30 PM",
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
• Metal Rate (Demo): ${formatINR(calcResult.ratePerGram)}/g
• Making Charges (${calcResult.makingChargePercent}%): ${formatINR(calcResult.makingCharges)}
• Additional Stone/Accents: ${formatINR(calcResult.additionalCharges)}
• Applicable GST (${calcResult.gstPercent}%): ${formatINR(calcResult.gstAmount)}
• Estimated Total: ${formatINR(calcResult.totalEstimatedPrice)}

Kindly confirm current showroom pricing and delivery timeline.`
  );

  return `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${text}`;
};
