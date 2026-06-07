const Joi = require('joi');

// Password complexity regex: 8-16 chars, >= 1 uppercase, >= 1 special char
const passwordRegex = /^(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,16}$/;

const schemas = {
  signup: Joi.object({
    name: Joi.string().min(20).max(60).required().messages({
      'string.min': 'Name must be at least 20 characters long',
      'string.max': 'Name cannot exceed 60 characters'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Email must be a valid RFC compliant email address'
    }),
    password: Joi.string().pattern(passwordRegex).required().messages({
      'string.pattern.base': 'Password must be 8-16 characters and contain at least one uppercase letter and one special character'
    }),
    address: Joi.string().max(400).required().messages({
      'string.max': 'Address cannot exceed 400 characters'
    })
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  updatePassword: Joi.object({
    password: Joi.string().pattern(passwordRegex).required().messages({
      'string.pattern.base': 'Password must be 8-16 characters and contain at least one uppercase letter and one special character'
    })
  }),

  adminCreateUser: Joi.object({
    name: Joi.string().min(20).max(60).required().messages({
      'string.min': 'Name must be at least 20 characters long',
      'string.max': 'Name cannot exceed 60 characters'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Email must be a valid RFC compliant email address'
    }),
    password: Joi.string().pattern(passwordRegex).required().messages({
      'string.pattern.base': 'Password must be 8-16 characters and contain at least one uppercase letter and one special character'
    }),
    address: Joi.string().max(400).required().messages({
      'string.max': 'Address cannot exceed 400 characters'
    }),
    role: Joi.string().valid('Admin', 'Normal', 'Owner').required()
  }),

  adminCreateStore: Joi.object({
    name: Joi.string().min(3).max(100).required().messages({
      'string.min': 'Store name must be at least 3 characters long',
      'string.max': 'Store name cannot exceed 100 characters'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Email must be a valid RFC compliant email address'
    }),
    address: Joi.string().max(400).required().messages({
      'string.max': 'Address cannot exceed 400 characters'
    }),
    ownerId: Joi.number().integer().allow(null).optional()
  }),

  submitRating: Joi.object({
    storeId: Joi.number().integer().required(),
    rating: Joi.number().integer().min(1).max(5).required().messages({
      'number.min': 'Rating must be at least 1',
      'number.max': 'Rating cannot exceed 5'
    })
  })
};

const validateBody = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
      return res.status(500).json({ error: `Validation schema '${schemaName}' not found` });
    }
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(d => d.message)
      });
    }
    next();
  };
};

module.exports = {
  validateBody
};
