/**
 * Reusable Jewellery Price Calculation Helper (Server-side)
 * Uses BIS standard 3% Jewellery GST in India
 */
const calculateProductPrice = (product, activeRates) => {
  if (product.fixedPrice && product.fixedPrice > 0) {
    return {
      subtotal: product.fixedPrice,
      gstAmount: Math.round((product.fixedPrice * 3) / 100),
      totalPrice: Math.round(product.fixedPrice * 1.03),
      ratePerGram: 0,
      metalValue: product.fixedPrice,
      makingCharges: 0,
    };
  }

  const metal = product.metal || 'Gold';
  const purity = product.purity || (metal === 'Gold' ? '22K' : '925');
  const weight = parseFloat(product.weight) || 0;
  const makingChargePercent = parseFloat(product.makingChargePercent) || 12;
  const additionalCharges = parseFloat(product.additionalCharges) || 0;

  // Extract rate per gram
  let ratePerGram = 0;
  if (metal === 'Gold') {
    ratePerGram = activeRates?.gold?.[purity]?.ratePerGram || 7210;
  } else {
    ratePerGram = activeRates?.silver?.[purity]?.ratePerGram || 87.50;
  }

  const metalValue = Math.round(weight * ratePerGram);
  const makingCharges = Math.round((metalValue * makingChargePercent) / 100);
  const subtotal = metalValue + makingCharges + additionalCharges;
  const gstAmount = Math.round((subtotal * 3) / 100); // 3% GST
  const totalPrice = subtotal + gstAmount;

  return {
    ratePerGram,
    metalValue,
    makingCharges,
    makingChargePercent,
    additionalCharges,
    subtotal,
    gstPercent: 3,
    gstAmount,
    totalPrice,
  };
};

module.exports = { calculateProductPrice };
