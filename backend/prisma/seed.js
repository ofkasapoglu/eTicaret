const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@ecommerce.com' },
    update: {},
    create: {
      email: 'admin@ecommerce.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      phone: '+905551234567',
      role: 'ADMIN'
    }
  });
  console.log('✅ Admin user created');

  // Create test user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      password: userPassword,
      firstName: 'Test',
      lastName: 'User',
      phone: '+905559876543',
      role: 'USER'
    }
  });
  console.log('✅ Test user created');

  // Create categories
  const categories = [
    {
      name: 'Elektronik',
      description: 'Elektronik ürünler ve aksesuarlar',
      slug: 'elektronik',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500',
      sortOrder: 1
    },
    {
      name: 'Giyim',
      description: 'Kadın, erkek ve çocuk giyim',
      slug: 'giyim',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500',
      sortOrder: 2
    },
    {
      name: 'Ev & Yaşam',
      description: 'Ev dekorasyonu ve yaşam ürünleri',
      slug: 'ev-yasam',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500',
      sortOrder: 3
    },
    {
      name: 'Spor & Outdoor',
      description: 'Spor malzemeleri ve outdoor ürünler',
      slug: 'spor-outdoor',
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
      sortOrder: 4
    }
  ];

  const createdCategories = [];
  for (const categoryData of categories) {
    const category = await prisma.category.upsert({
      where: { slug: categoryData.slug },
      update: {},
      create: categoryData
    });
    createdCategories.push(category);
  }
  console.log('✅ Categories created');

  // Create subcategories
  const subcategories = [
    {
      name: 'Telefon & Tablet',
      description: 'Akıllı telefonlar ve tabletler',
      slug: 'telefon-tablet',
      parentId: createdCategories[0].id,
      sortOrder: 1
    },
    {
      name: 'Bilgisayar',
      description: 'Laptop, masaüstü ve aksesuarlar',
      slug: 'bilgisayar',
      parentId: createdCategories[0].id,
      sortOrder: 2
    },
    {
      name: 'Erkek Giyim',
      description: 'Erkek giyim ürünleri',
      slug: 'erkek-giyim',
      parentId: createdCategories[1].id,
      sortOrder: 1
    },
    {
      name: 'Kadın Giyim',
      description: 'Kadın giyim ürünleri',
      slug: 'kadin-giyim',
      parentId: createdCategories[1].id,
      sortOrder: 2
    }
  ];

  const createdSubcategories = [];
  for (const subcategoryData of subcategories) {
    const subcategory = await prisma.category.upsert({
      where: { slug: subcategoryData.slug },
      update: {},
      create: subcategoryData
    });
    createdSubcategories.push(subcategory);
  }
  console.log('✅ Subcategories created');

  // Create products
  const products = [
    {
      name: 'iPhone 15 Pro',
      description: 'Apple iPhone 15 Pro 128GB - Titanium Blue. A17 Pro çip, ProRAW fotoğraf çekimi, Action Button ve daha fazlası.',
      slug: 'iphone-15-pro',
      sku: 'TEL001',
      price: 54999.99,
      comparePrice: 59999.99,
      stock: 25,
      categoryId: createdSubcategories[0].id,
      isFeatured: true,
      weight: 0.187,
      dimensions: '14.67 x 7.09 x 0.83 cm'
    },
    {
      name: 'Samsung Galaxy S24',
      description: 'Samsung Galaxy S24 256GB - Phantom Black. Snapdragon 8 Gen 3, 50MP kamera, 120Hz AMOLED ekran.',
      slug: 'samsung-galaxy-s24',
      sku: 'TEL002',
      price: 42999.99,
      comparePrice: 47999.99,
      stock: 30,
      categoryId: createdSubcategories[0].id,
      isFeatured: true,
      weight: 0.168,
      dimensions: '14.7 x 7.06 x 0.76 cm'
    },
    {
      name: 'MacBook Air M3',
      description: 'Apple MacBook Air 13" M3 çip 8GB RAM 256GB SSD - Midnight. Yeni M3 çip ile güçlü performans.',
      slug: 'macbook-air-m3',
      sku: 'BIL001',
      price: 47999.99,
      comparePrice: 52999.99,
      stock: 15,
      categoryId: createdSubcategories[1].id,
      isFeatured: true,
      weight: 1.24,
      dimensions: '30.41 x 21.5 x 1.13 cm'
    },
    {
      name: 'Dell XPS 13',
      description: 'Dell XPS 13 Intel Core i7 16GB RAM 512GB SSD - Silver. Premium ultrabook deneyimi.',
      slug: 'dell-xps-13',
      sku: 'BIL002',
      price: 39999.99,
      stock: 12,
      categoryId: createdSubcategories[1].id,
      weight: 1.27,
      dimensions: '29.57 x 19.86 x 1.48 cm'
    },
    {
      name: 'Erkek Polo T-Shirt',
      description: '100% pamuk erkek polo t-shirt. Rahat kesim, nefes alabilir kumaş. Çeşitli renk seçenekleri.',
      slug: 'erkek-polo-tshirt',
      sku: 'GIY001',
      price: 299.99,
      comparePrice: 399.99,
      stock: 50,
      categoryId: createdSubcategories[2].id,
      weight: 0.2,
      dimensions: 'M: 72x52 cm'
    },
    {
      name: 'Kadın Elbise',
      description: 'Şık kadın elbise, özel günler için ideal. Kaliteli kumaş, modern tasarım.',
      slug: 'kadin-elbise',
      sku: 'GIY002',
      price: 599.99,
      comparePrice: 799.99,
      stock: 35,
      categoryId: createdSubcategories[3].id,
      isFeatured: true,
      weight: 0.3,
      dimensions: 'M: 95x45 cm'
    }
  ];

  const createdProducts = [];
  for (const productData of products) {
    const product = await prisma.product.upsert({
      where: { slug: productData.slug },
      update: {},
      create: productData
    });
    createdProducts.push(product);
  }
  console.log('✅ Products created');

  // Create product images
  const productImages = [
    // iPhone 15 Pro images
    {
      productId: createdProducts[0].id,
      url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500',
      altText: 'iPhone 15 Pro - Front View',
      sortOrder: 0
    },
    {
      productId: createdProducts[0].id,
      url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500',
      altText: 'iPhone 15 Pro - Back View',
      sortOrder: 1
    },
    // Samsung Galaxy S24 images
    {
      productId: createdProducts[1].id,
      url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500',
      altText: 'Samsung Galaxy S24 - Front View',
      sortOrder: 0
    },
    // MacBook Air M3 images
    {
      productId: createdProducts[2].id,
      url: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500',
      altText: 'MacBook Air M3 - Open View',
      sortOrder: 0
    },
    // Dell XPS 13 images
    {
      productId: createdProducts[3].id,
      url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500',
      altText: 'Dell XPS 13 - Side View',
      sortOrder: 0
    },
    // Polo T-Shirt images
    {
      productId: createdProducts[4].id,
      url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
      altText: 'Erkek Polo T-Shirt',
      sortOrder: 0
    },
    // Kadın Elbise images
    {
      productId: createdProducts[5].id,
      url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500',
      altText: 'Kadın Elbise',
      sortOrder: 0
    }
  ];

  for (const imageData of productImages) {
    await prisma.productImage.create({
      data: imageData
    });
  }
  console.log('✅ Product images created');

  // Create user address
  await prisma.address.create({
    data: {
      userId: user.id,
      title: "Ev",
      fullName: "Test User",
      phone: "+905559876543",
      address: "Atatürk Mahallesi, Cumhuriyet Caddesi No: 123/5",
      city: "İstanbul",
      district: "Kadıköy",
      zipCode: "34710",
      isDefault: true
    }
  });
  console.log('✅ User address created');

  console.log('🎉 Database seeding completed successfully!');
  console.log('');
  console.log('📧 Admin credentials:');
  console.log('   Email: admin@ecommerce.com');
  console.log('   Password: admin123');
  console.log('');
  console.log('📧 Test user credentials:');
  console.log('   Email: user@example.com');
  console.log('   Password: user123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

