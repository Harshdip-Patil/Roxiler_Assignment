const bcrypt = require('bcryptjs');
const prisma = require('../utils/db');

// POST /api/admin/users
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role
      }
    });

    return res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Admin create user error:', error);
    return res.status(500).json({ error: 'Internal server error while creating user' });
  }
};

// POST /api/admin/stores
const createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const existingStore = await prisma.store.findUnique({
      where: { email }
    });

    if (existingStore) {
      return res.status(400).json({ error: 'Store email is already registered' });
    }

    // If ownerId is provided, check if the user exists and is an Owner
    if (ownerId) {
      const owner = await prisma.user.findUnique({
        where: { id: ownerId }
      });
      if (!owner) {
        return res.status(400).json({ error: 'Store owner user not found' });
      }
      if (owner.role !== 'Owner') {
        return res.status(400).json({ error: 'Assigned user does not have the Owner role' });
      }
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId: ownerId || null
      }
    });

    return res.status(201).json({
      message: 'Store created successfully',
      store
    });
  } catch (error) {
    console.error('Admin create store error:', error);
    return res.status(500).json({ error: 'Internal server error while creating store' });
  }
};

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStores = await prisma.store.count();
    const totalRatings = await prisma.rating.count();

    return res.json({
      totalUsers,
      totalStores,
      totalRatings
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return res.status(500).json({ error: 'Internal server error fetching dashboard counts' });
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'id', sortOrder = 'asc' } = req.query;

    const where = {};
    if (name) where.name = { contains: name };
    if (email) where.email = { contains: email };
    if (address) where.address = { contains: address };
    if (role) where.role = role;

    // Allowed sortBy fields
    const validSortFields = ['id', 'name', 'email', 'address', 'role'];
    const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'id';
    const actualSortOrder = ['asc', 'desc'].includes(sortOrder.toLowerCase()) ? sortOrder.toLowerCase() : 'asc';

    const users = await prisma.user.findMany({
      where,
      orderBy: {
        [actualSortBy]: actualSortOrder
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true
      }
    });

    return res.json(users);
  } catch (error) {
    console.error('Admin get users error:', error);
    return res.status(500).json({ error: 'Internal server error fetching users' });
  }
};

// GET /api/admin/stores
const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'id', sortOrder = 'asc' } = req.query;

    const where = {};
    if (name) where.name = { contains: name };
    if (email) where.email = { contains: email };
    if (address) where.address = { contains: address };

    // Allowed sortBy fields
    const validSortFields = ['id', 'name', 'email', 'address'];
    const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'id';
    const actualSortOrder = ['asc', 'desc'].includes(sortOrder.toLowerCase()) ? sortOrder.toLowerCase() : 'asc';

    const stores = await prisma.store.findMany({
      where,
      orderBy: {
        [actualSortBy]: actualSortOrder
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return res.json(stores);
  } catch (error) {
    console.error('Admin get stores error:', error);
    return res.status(500).json({ error: 'Internal server error fetching stores' });
  }
};

module.exports = {
  createUser,
  createStore,
  getDashboard,
  getUsers,
  getStores
};
