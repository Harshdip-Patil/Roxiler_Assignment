const prisma = require('../utils/db');

// GET /api/owner/dashboard
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Fetch all stores owned by this owner, including ratings and the reviewers' profile info
    const stores = await prisma.store.findMany({
      where: { ownerId },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                address: true
              }
            }
          }
        }
      }
    });

    if (stores.length === 0) {
      return res.json({
        message: 'No stores assigned to this owner yet.',
        stores: []
      });
    }

    const storesDashboard = stores.map(store => {
      const ratings = store.ratings;
      const count = ratings.length;
      const sum = ratings.reduce((acc, curr) => acc + curr.rating, 0);
      const averageRating = count > 0 ? parseFloat((sum / count).toFixed(2)) : 0;

      const reviews = ratings.map(r => ({
        id: r.id,
        rating: r.rating,
        user: {
          id: r.user.id,
          name: r.user.name,
          email: r.user.email,
          address: r.user.address
        }
      }));

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating,
        reviews
      };
    });

    // We can return the array of stores owned by this owner.
    // If the owner owns exactly one store, the frontend can easily access the first element.
    return res.json({
      stores: storesDashboard
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    return res.status(500).json({ error: 'Internal server error fetching owner dashboard' });
  }
};

module.exports = {
  getOwnerDashboard
};
