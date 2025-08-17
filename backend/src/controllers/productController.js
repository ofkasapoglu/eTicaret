const { PrismaClient } = require('@prisma/client');
const { successResponse, errorResponse, paginationResponse } = require('../utils/response');
const { generateUniqueSlug, generateSKU } = require('../utils/slug');

const prisma = new PrismaClient();

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minPrice,
      maxPrice,
      featured
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const orderBy = {};
    orderBy[sortBy] = sortOrder;

    // Build where clause
    const whereClause = {
      isActive: true
    };

    if (category) {
      const categoryData = await prisma.category.findUnique({
        where: { slug: category }
      });
      if (categoryData) {
        whereClause.categoryId = categoryData.id;
      }
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (minPrice || maxPrice) {
      whereClause.price = {};
      if (minPrice) whereClause.price.gte = parseFloat(minPrice);
      if (maxPrice) whereClause.price.lte = parseFloat(maxPrice);
    }

    if (featured === 'true') {
      whereClause.isFeatured = true;
    }

    const [products, totalProducts] = await Promise.all([
      prisma.product.findMany({
        where: whereClause,
        include: {
          images: {
            orderBy: { sortOrder: 'asc' },
            take: 1
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        },
        orderBy,
        skip,
        take: parseInt(limit)
      }),
      prisma.product.count({
        where: whereClause
      })
    ]);

    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit),
      total: totalProducts,
      totalPages: Math.ceil(totalProducts / parseInt(limit))
    };

    paginationResponse(res, { products }, pagination);
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    if (!product.isActive) {
      return errorResponse(res, 'Product is not available', 404);
    }

    // Get related products from same category
    const relatedProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        isActive: true,
        NOT: { id: product.id }
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
          take: 1
        }
      },
      take: 4
    });

    successResponse(res, { product, relatedProducts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = async (req, res, next) => {
  try {
    const { limit = 8 } = req.query;

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        isFeatured: true
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
          take: 1
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit)
    });

    successResponse(res, { products });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      categoryId,
      price,
      comparePrice,
      stock,
      weight,
      dimensions,
      isFeatured,
      images
    } = req.body;

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      return errorResponse(res, 'Category not found', 404);
    }

    // Generate unique slug and SKU
    const slug = await generateUniqueSlug(name, 'product');
    const sku = generateSKU(category.name, name);

    const product = await prisma.product.create({
      data: {
        name,
        description,
        slug,
        sku,
        categoryId,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        stock: parseInt(stock),
        weight: weight ? parseFloat(weight) : null,
        dimensions,
        isFeatured: isFeatured || false,
        images: {
          create: images?.map((image, index) => ({
            url: image.url,
            altText: image.altText || name,
            sortOrder: index
          })) || []
        }
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });

    successResponse(res, { product }, 'Product created successfully', 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      categoryId,
      price,
      comparePrice,
      stock,
      weight,
      dimensions,
      isFeatured,
      isActive,
      images
    } = req.body;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
      include: { images: true }
    });

    if (!existingProduct) {
      return errorResponse(res, 'Product not found', 404);
    }

    // Check if category exists
    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: categoryId }
      });

      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }
    }

    // Generate new slug if name changed
    let slug = existingProduct.slug;
    if (name && name !== existingProduct.name) {
      slug = await generateUniqueSlug(name, 'product', 'slug', id);
    }

    // Update product
    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description,
        slug,
        categoryId,
        price: price ? parseFloat(price) : undefined,
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        stock: stock ? parseInt(stock) : undefined,
        weight: weight ? parseFloat(weight) : null,
        dimensions,
        isFeatured,
        isActive
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });

    // Update images if provided
    if (images) {
      // Delete existing images
      await prisma.productImage.deleteMany({
        where: { productId: id }
      });

      // Create new images
      await prisma.productImage.createMany({
        data: images.map((image, index) => ({
          productId: id,
          url: image.url,
          altText: image.altText || name,
          sortOrder: index
        }))
      });
    }

    successResponse(res, { product }, 'Product updated successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    await prisma.product.delete({
      where: { id }
    });

    successResponse(res, null, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Add product image
// @route   POST /api/products/:id/images
// @access  Private/Admin
const addProductImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { url, altText } = req.body;

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    // Get next sort order
    const lastImage = await prisma.productImage.findFirst({
      where: { productId: id },
      orderBy: { sortOrder: 'desc' }
    });

    const sortOrder = lastImage ? lastImage.sortOrder + 1 : 0;

    const image = await prisma.productImage.create({
      data: {
        productId: id,
        url,
        altText: altText || product.name,
        sortOrder
      }
    });

    successResponse(res, { image }, 'Product image added successfully', 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage
};

