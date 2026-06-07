const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { validateBody } = require('./middleware/validation');
const { authenticateToken, checkRole } = require('./middleware/auth');

const authController = require('./controllers/authController');
const adminController = require('./controllers/adminController');
const userController = require('./controllers/userController');
const ownerController = require('./controllers/ownerController');

const app = express();

app.use(cors());
app.use(express.json());

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Authentication Routes
app.post('/api/auth/signup', validateBody('signup'), authController.signup);
app.post('/api/auth/login', validateBody('login'), authController.login);
app.put('/api/auth/update-password', authenticateToken, validateBody('updatePassword'), authController.updatePassword);

// Admin Routes (Admin Only)
app.post('/api/admin/users', authenticateToken, checkRole(['Admin']), validateBody('adminCreateUser'), adminController.createUser);
app.post('/api/admin/stores', authenticateToken, checkRole(['Admin']), validateBody('adminCreateStore'), adminController.createStore);
app.get('/api/admin/dashboard', authenticateToken, checkRole(['Admin']), adminController.getDashboard);
app.get('/api/admin/users', authenticateToken, checkRole(['Admin']), adminController.getUsers);
app.get('/api/admin/stores', authenticateToken, checkRole(['Admin']), adminController.getStores);

// Normal User Routes (Normal Only)
app.get('/api/users/stores', authenticateToken, checkRole(['Normal']), userController.getStoresForUser);
app.post('/api/users/ratings', authenticateToken, checkRole(['Normal']), validateBody('submitRating'), userController.submitRating);

// Store Owner Routes (Owner Only)
app.get('/api/owner/dashboard', authenticateToken, checkRole(['Owner']), ownerController.getOwnerDashboard);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
