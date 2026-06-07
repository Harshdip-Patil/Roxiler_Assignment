const prisma = require('../utils/db');

// GET /api/users/stores
const getStoresForUser = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch all stores with their associated ratings
    const stores = await prisma.store.findMany({
      include: {
        ratings: {
          select: {
            userId: true,
            rating: true
          }
        }
      }
    });

    // Map stores to include average rating and the calling user's specific rating
    const storesWithRatings = stores.map(store => {
      const ratings = store.ratings;
      const count = ratings.length;
      const sum = ratings.reduce((acc, curr) => acc + curr.rating, 0);
      const averageRating = count > 0 ? parseFloat((sum / count).toFixed(2)) : 0;
      
      const userSpecificRating = ratings.find(r => r.userId === userId);

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
        averageRating,
        userRating: userSpecificRating ? userSpecificRating.rating : null
      };
    });

    return res.json(storesWithRatings);
  } catch (error) {
    console.error('User get stores error:', error);
    return res.status(500).json({ error: 'Internal server error while retrieving stores' });
  }
};

// POST /api/users/ratings
const submitRating = async (req, res) => {
  try {
    const userId = req.user.id;
    const { storeId, rating } = req.body;

    // Verify if store exists
    const store = await prisma.store.findUnique({
      where: { id: parseInt(storeId) }
    });

    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Upsert rating (update if exists, create if not)
    const upsertedRating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId,
          storeId: parseInt(storeId)
        }
      },
      update: {
        rating: parseInt(rating)
      },
      create: {
        userId,
        storeId: parseInt(storeId),
        rating: parseInt(rating)
      }
    });

    return res.json({
      message: 'Rating submitted successfully',
      rating: upsertedRating
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    return res.status(500).json({ error: 'Internal server error while submitting rating' });
  }
};

module.exports = {
  getStoresForUser,
  submitRating
};
