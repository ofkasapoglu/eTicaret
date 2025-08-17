const { PrismaClient } = require('@prisma/client');
const { successResponse, errorResponse, paginationResponse } = require('../utils/response');
const { generateUniqueSlug } = require('../utils/slug');

const prisma = new PrismaClient();

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const { includeInactive = 'false' } = req.query;

    const whereClause = {};
    if (includeInactive !== 'true') {
      whereClause.isActive = true;
    }

    const categories = await prisma.category.findMany({
      where: whereClause,
      include: {
        children: {
          where: includeInactive !== 'true' ? { isActive: true } : {},
          orderBy: { sortOrder: 'asc' }
        },
        _count: {
          select: {
            products: {
              where: { isActive: true }
            }
          }
        }
      },
      orderBy: { sortOrder: 'asc' }
    });

    // Build hierarchical structure
    const rootCategories = categories.filter(cat => !cat.parentId);

    successResponse(res, { categories: rootCategories });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category by slug
// @route   GET /api/categories/:slug
// @access  Public
const getCategoryBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 12, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' }
        },
        parent: true,
        _count: {
          select: {
            products: {
              where: { isActive: true }
            }
          }
        }
      }
    });

    if (!category) {
      return errorResponse(res, 'Category not found', 404);
    }

    if (!category.isActive) {
      return errorResponse(res, 'Category is not active', 404);
    }

    // Get products in this category
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const orderBy = {};
    orderBy[sortBy] = sortOrder;

    const [products, totalProducts] = await Promise.all([
      prisma.product.findMany({
        where: {
          categoryId: category.id,
          isActive: true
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
        orderBy,
        skip,
        take: parseInt(limit)
      }),
      prisma.product.count({
        where: {
          categoryId: category.id,
          isActive: true
        }
      })
    ]);

    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit),
      total: totalProducts,
      totalPages: Math.ceil(totalProducts / parseInt(limit))
    };

    paginationResponse(res, { category, products }, pagination);
  } catch (error) {
    next(error);
  }
};

// @desc    Get category tree
// @route   GET /api/categories/tree
// @access  Public
const getCategoryTree = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        children: {
          where: { isActive: true },
          include: {
            children: {
              where: { isActive: true },
              orderBy: { sortOrder: 'asc' }
            }
          },
          orderBy: { sortOrder: 'asc' }
        },
        _count: {
          select: {
            products: {
              where: { isActive: true }
            }
          }
        }
      },
      orderBy: { sortOrder: 'asc' }
    });

    const rootCategories = categories.filter(cat => !cat.parentId);

    successResponse(res, { categories: rootCategories });
  } catch (error) {
    next(error);
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res, next) => {
  try {
    const { name, description, parentId, image, sortOrder } = req.body;

    // Generate unique slug
    const slug = await generateUniqueSlug(name, 'category');

    const category = await prisma.category.create({
      data: {
        name,
        description,
        slug,
        parentId,
        image,
        sortOrder: sortOrder || 0
      },
      include: {
        parent: true,
        children: true
      }
    });

    successResponse(res, { category }, 'Category created successfully', 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, parentId, image, sortOrder, isActive } = req.body;

    const existingCategory = await prisma.category.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return errorResponse(res, 'Category not found', 404);
    }

    // Generate new slug if name changed
    let slug = existingCategory.slug;
    if (name && name !== existingCategory.name) {
      slug = await generateUniqueSlug(name, 'category', 'slug', id);
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        description,
        slug,
        parentId,
        image,
        sortOrder,
        isActive
      },
      include: {
        parent: true,
        children: true,
        _count: {
          select: {
            products: true
          }
        }
      }
    });

    successResponse(res, { category }, 'Category updated successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        children: true,
        products: true
      }
    });

    if (!category) {
      return errorResponse(res, 'Category not found', 404);
    }

    // Check if category has children
    if (category.children.length > 0) {
      return errorResponse(res, 'Cannot delete category with subcategories', 400);
    }

    // Check if category has products
    if (category.products.length > 0) {
      return errorResponse(res, 'Cannot delete category with products', 400);
    }

    await prisma.category.delete({
      where: { id }
    });

    successResponse(res, null, 'Category deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryBySlug,
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory
};

