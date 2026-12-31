const Property = require('../models/Property');
const User = require('../models/User');
const { MESSAGES, STATUS_CODES, PROPERTY_STATUS } = require('../config/constants');
const { validateProperty, normalizePhone } = require('../utils/validators');

/**
 * Add a new property
 * POST /api/properties/add
 * Requires: Authentication
 */
const addProperty = async (req, res) => {
  try {
    const data = req.body || {};
    const errors = validateProperty(data);

    const owner = await User.findById(req.user.id);
    if (!owner) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({
        message: MESSAGES.AUTH.USER_NOT_FOUND,
      });
    }

    // Tenants need a way to reach the owner
    const phone = normalizePhone(data.contactPhone || owner.phone);
    if (!phone) errors.push('Enter a valid 10-digit mobile number');

    if (errors.length > 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({ message: errors.join('. ') });
    }

    // Copy only the fields an owner may set. 'status' is never taken from the
    // request, so every listing starts as Pending.
    const newProperty = new Property({
      owner: owner._id,
      title: data.title.trim(),
      type: data.type,
      bhk: data.bhk || undefined,
      size: data.size || undefined,
      description: data.description,
      amenities: Array.isArray(data.amenities) ? data.amenities.filter(Boolean) : [],
      address: {
        sectorOrPhase: data.address.sectorOrPhase.trim(),
        city: data.address.city.trim(),
      },
      monthlyRent: data.monthlyRent,
      electricity: data.electricity,
      rules: data.rules,
      images: data.images,
      image: data.images[0],
    });

    await newProperty.save();

    if (owner.phone !== phone) {
      owner.phone = phone;
      await owner.save();
    }

    res.status(STATUS_CODES.CREATED).json({
      message: MESSAGES.PROPERTY.ADDED_SUCCESS,
      property: newProperty,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(STATUS_CODES.BAD_REQUEST).json({ message: error.message });
    }
    console.error('Add property error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Get all approved properties
 * GET /api/properties/all
 * Public endpoint
 */
const getAllApprovedProperties = async (req, res) => {
  try {
    const properties = await Property.find({
      status: PROPERTY_STATUS.APPROVED,
    }).populate('owner', 'name');

    res.status(STATUS_CODES.SUCCESS).json(properties);
  } catch (error) {
    console.error('Fetch properties error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Get all pending properties (Admin only)
 * GET /api/properties/admin/pending
 * Requires: Authentication + Admin role
 */
const getPendingProperties = async (req, res) => {
  try {
    const pendingProps = await Property.find({
      status: PROPERTY_STATUS.PENDING,
    }).populate('owner', 'name email phone');

    res.status(STATUS_CODES.SUCCESS).json(pendingProps);
  } catch (error) {
    console.error('Fetch pending properties error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Approve a property (Admin only)
 * PATCH /api/properties/approve/:id
 * Requires: Authentication + Admin role
 */
const approveProperty = async (req, res) => {
  try {
    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      { status: PROPERTY_STATUS.APPROVED },
      { new: true }
    );

    if (!updated) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: MESSAGES.PROPERTY.NOT_FOUND,
      });
    }

    res.status(STATUS_CODES.SUCCESS).json({
      message: MESSAGES.PROPERTY.APPROVED,
      property: updated,
    });
  } catch (error) {
    console.error('Approve property error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Reject a property (Admin only)
 * DELETE /api/properties/reject/:id
 * Requires: Authentication + Admin role
 */
const rejectProperty = async (req, res) => {
  try {
    const deleted = await Property.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: MESSAGES.PROPERTY.NOT_FOUND,
      });
    }

    res.status(STATUS_CODES.SUCCESS).json({
      message: MESSAGES.PROPERTY.REJECTED,
    });
  } catch (error) {
    console.error('Reject property error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Toggle favorite status of a property
 * POST /api/properties/favorite/:id
 * Requires: Authentication
 */
const toggleFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const propertyId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: MESSAGES.AUTH.USER_NOT_FOUND,
      });
    }

    const favIndex = user.favorites.indexOf(propertyId);
    let isFavorited = false;

    if (favIndex > -1) {
      user.favorites.splice(favIndex, 1);
    } else {
      const property = await Property.exists({
        _id: propertyId,
        status: PROPERTY_STATUS.APPROVED,
      });
      if (!property) {
        return res.status(STATUS_CODES.NOT_FOUND).json({
          message: MESSAGES.PROPERTY.NOT_FOUND,
        });
      }
      user.favorites.push(propertyId);
      isFavorited = true;
    }

    await user.save();

    res.status(STATUS_CODES.SUCCESS).json({
      message: isFavorited
        ? MESSAGES.FAVORITES.ADDED
        : MESSAGES.FAVORITES.REMOVED,
      isFavorited,
      favorites: user.favorites,
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Get user's favorite properties
 * GET /api/properties/favorites
 * Requires: Authentication
 */
const getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate({
      path: 'favorites',
      populate: { path: 'owner', select: 'name' },
    });

    if (!user) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: MESSAGES.AUTH.USER_NOT_FOUND,
      });
    }

    res.status(STATUS_CODES.SUCCESS).json(user.favorites);
  } catch (error) {
    console.error('Fetch favorites error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Get all approved properties (Admin only)
 * GET /api/properties/admin/approved
 * Requires: Authentication + Admin role
 */
const getApprovedProperties = async (req, res) => {
  try {
    const approvedProps = await Property.find({
      status: PROPERTY_STATUS.APPROVED,
    }).populate('owner', 'name email phone');

    res.status(STATUS_CODES.SUCCESS).json(approvedProps);
  } catch (error) {
    console.error('Fetch approved properties error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Delete an approved property (Admin only)
 * DELETE /api/properties/delete/:id
 * Requires: Authentication + Admin role
 */
const deleteApprovedProperty = async (req, res) => {
  try {
    const deleted = await Property.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: MESSAGES.PROPERTY.NOT_FOUND,
      });
    }

    res.status(STATUS_CODES.SUCCESS).json({
      message: 'Property deleted successfully!',
    });
  } catch (error) {
    console.error('Delete property error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Get the owner's contact details for an approved property
 * GET /api/properties/:id/contact
 * Requires: Authentication
 */
const getOwnerContact = async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      status: PROPERTY_STATUS.APPROVED,
    }).populate('owner', 'name email phone');

    if (!property?.owner) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: 'Owner details are not available',
      });
    }

    const { name, email, phone } = property.owner;
    res.status(STATUS_CODES.SUCCESS).json({
      name,
      email,
      phone: normalizePhone(phone) || phone,
    });
  } catch (error) {
    console.error('Fetch owner contact error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

module.exports = {
  getOwnerContact,
  addProperty,
  getAllApprovedProperties,
  getPendingProperties,
  approveProperty,
  rejectProperty,
  toggleFavorite,
  getFavorites,
  getApprovedProperties,
  deleteApprovedProperty,
};
