const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '../../.env') });
const Product = require('../models/Product');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tirupati_jewellers');
  console.log('Connected to MongoDB');

  // Read products.js
  const productsFilePath = path.join(__dirname, '../../../Frontend/src/data/products.js');
  const fileContent = fs.readFileSync(productsFilePath, 'utf8');

  // Clean all ES module exports
  const cleaned = fileContent
    .replace(/export\s+const\s+/g, 'const ')
    + '\nmodule.exports = PRODUCTS;';
  const tempFile = path.join(__dirname, 'temp_products.cjs');
  fs.writeFileSync(tempFile, cleaned, 'utf8');

  const productsList = require('./temp_products.cjs');
  fs.unlinkSync(tempFile);

  console.log(`Found ${productsList.length} products in static data.`);

  let inserted = 0;
  let updated = 0;

  for (const item of productsList) {
    let normalizedPurity = '22K';
    if (item.metal === 'Silver') {
      normalizedPurity = (item.purity && item.purity.includes('999')) ? '999' : '925';
    } else {
      if (item.purity && ['24K', '22K', '18K', '14K'].includes(item.purity)) {
        normalizedPurity = item.purity;
      }
    }

    const existing = await Product.findOne({ sku: item.id });
    const productData = {
      sku: item.id,
      name: item.name,
      metal: item.metal,
      category: (item.categorySlug || item.category || 'rings').toLowerCase(),
      subcategory: item.category || '',
      purity: normalizedPurity,
      purityDescription: item.purityDescription || '',
      weight: item.weight || 10,
      size: item.size || 'Standard',
      makingChargePercent: item.makingCharges ? parseFloat(item.makingCharges) || 12 : 12,
      stoneCharges: 0,
      additionalCharges: 0,
      fixedPrice: item.price || 0,
      estimatedPrice: item.price || 0,
      images: item.images || [],
      thumbnailImage: (item.images && item.images[0]) || '',
      status: 'published',
      inStock: item.inStock !== false,
      stockQuantity: 5,
      minStockAlert: 2,
      isFeatured: !!item.isFeatured,
      isBestSeller: !!item.isBestSeller,
      isNewArrival: !!item.isNewArrival,
      description: item.description || '',
      occasion: item.occasion || 'Traditional'
    };

    if (existing) {
      // Keep existing custom edits if any, or update essential fields
      await Product.updateOne({ sku: item.id }, { $set: productData });
      updated++;
    } else {
      await Product.create(productData);
      inserted++;
    }
  }

  console.log(`Seeding complete. Inserted: ${inserted}, Updated: ${updated}, Total in DB: ${await Product.countDocuments()}`);
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
