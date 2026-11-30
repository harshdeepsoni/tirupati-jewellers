// Metal Rates Demo Data
// Clearly marked as DEMO DATA per project requirements.
// Reusable architecture designed for easy live API integration.

export const DEMO_RATES = {
  isDemo: true,
  disclaimer: "Demo Rate – Not Live Market Price. Rates are updated for estimation purposes only.",
  lastUpdated: "Today, 10:30 AM IST",
  gold: {
    "24K": {
      purity: "99.9% Pure Gold",
      ratePerGram: 7850,
      change: "+0.45%",
      isPositive: true,
      description: "Standard bullion rate for fine gold"
    },
    "22K": {
      purity: "91.6% Hallmark Gold",
      ratePerGram: 7210,
      change: "+0.38%",
      isPositive: true,
      description: "Standard jewellery making gold (916 BIS Hallmark)"
    },
    "18K": {
      purity: "75.0% Diamond Jewellery Gold",
      ratePerGram: 5910,
      change: "+0.32%",
      isPositive: true,
      description: "Popular for contemporary & studded jewellery"
    }
  },
  silver: {
    "999": {
      purity: "99.9% Fine Silver",
      ratePerGram: 94.50,
      ratePerKg: 94500,
      change: "-0.20%",
      isPositive: false,
      description: "Pure silver coins, bars, and sacred idols"
    },
    "925": {
      purity: "92.5% Sterling Silver",
      ratePerGram: 87.50,
      ratePerKg: 87500,
      change: "+0.15%",
      isPositive: true,
      description: "Hallmarked sterling silver ornaments & modern accessories"
    }
  }
};
