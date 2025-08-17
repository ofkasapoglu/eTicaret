// Generate slug from text
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    // Replace Turkish characters
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/Ğ/g, 'G')
    .replace(/Ü/g, 'U')
    .replace(/Ş/g, 'S')
    .replace(/İ/g, 'I')
    .replace(/Ö/g, 'O')
    .replace(/Ç/g, 'C')
    // Replace spaces and special characters with hyphens
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

// Generate unique slug
const generateUniqueSlug = async (text, model, field = 'slug', id = null) => {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  
  let baseSlug = generateSlug(text);
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const whereClause = { [field]: slug };
    if (id) {
      whereClause.NOT = { id };
    }

    const existing = await prisma[model].findFirst({
      where: whereClause
    });

    if (!existing) {
      break;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// Generate SKU
const generateSKU = (categoryName, productName) => {
  const categoryCode = categoryName.substring(0, 3).toUpperCase();
  const productCode = productName.substring(0, 3).toUpperCase();
  const timestamp = Date.now().toString().slice(-6);
  
  return `${categoryCode}${productCode}${timestamp}`;
};

// Generate order number
const generateOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const timestamp = Date.now().toString().slice(-6);
  
  return `ORD-${year}${month}${day}-${timestamp}`;
};

module.exports = {
  generateSlug,
  generateUniqueSlug,
  generateSKU,
  generateOrderNumber
};

