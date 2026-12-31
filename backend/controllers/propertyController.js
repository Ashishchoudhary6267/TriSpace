const Property = require('../models/Property');
const User = require('../models/User');
const { MESSAGES, STATUS_CODES, PROPERTY_STATUS } = require('../config/constants');
const { validateProperty, normalizePhone } = require('../utils/validators');

/**
 * Copy only the fields an owner may set. 'status' is never taken from the
 * request: new and edited listings always wait for admin approval.
 */
const applyOwnerFields = (property, data) => {
  property.set({
    title: data.title.trim(),
    type: data.type,
    bhk: data.bhk || undefined,
    size: data.size || undefined,
    description: data.description,
    amenities: Array.isArray(data.amenities) ? data.amenities.filter(Boolean) : [],
    'address.sectorOrPhase': data.address.sectorOrPhase.trim(),
    'address.city': data.address.city.trim(),
    monthlyRent: data.monthlyRent,
    images: data.images,
    image: data.images[0],
    electricity: {
      isIncluded: data.electricity.isIncluded,
      perUnitRate: data.electricity.isIncluded ? undefined : data.electricity.perUnitRate || undefined,
    },
    rules: {
      hasCurfew: data.rules.hasCurfew,
      genderAllowed: data.rules.genderAllowed,
    },
    termsConfirmed: true,
    rejectionReason: undefined,
    status: PROPERTY_STATUS.PENDING,
  });
};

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

    const newProperty = new Property({ owner: owner._id });
    applyOwnerFields(newProperty, data);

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
    const updated = await Property.findOneAndUpdate(
      { _id: req.params.id, status: PROPERTY_STATUS.PENDING },
      { status: PROPERTY_STATUS.APPROVED },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: MESSAGES.PROPERTY.NOT_PENDING,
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
 * The owner keeps it in My Listings and can edit it to resubmit
 * PATCH /api/properties/reject/:id   body: { reason }
 * Requires: Authentication + Admin role
 */
const rejectProperty = async (req, res) => {
  try {
    const reason = req.body?.reason;
    if (typeof reason !== 'string' || !reason.trim() || reason.trim().length > 500) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        message: 'Give a reason of up to 500 characters',
      });
    }

    const rejected = await Property.findOneAndUpdate(
      { _id: req.params.id, status: PROPERTY_STATUS.PENDING },
      { status: PROPERTY_STATUS.REJECTED, rejectionReason: reason.trim() }
    );

    if (!rejected) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        message: MESSAGES.PROPERTY.NOT_PENDING,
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
      match: { status: PROPERTY_STATUS.APPROVED },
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
 * Get one live listing
 * GET /api/properties/:id
 * Public endpoint
 */
const getProperty = async (req, res) => {
  const property = await Property.findOne({
    _id: req.params.id,
    status: PROPERTY_STATUS.APPROVED,
  }).populate('owner', 'name');

  if (!property) {
    return res.status(STATUS_CODES.NOT_FOUND).json({ message: MESSAGES.PROPERTY.NOT_AVAILABLE });
  }
  res.status(STATUS_CODES.SUCCESS).json(property);
};

/**
 * Get every listing that belongs to the logged-in user
 * GET /api/properties/mine
 * Requires: Authentication
 */
const getMyProperties = async (req, res) => {
  const properties = await Property.find({ owner: req.user.id }).sort({ createdAt: -1 });
  res.status(STATUS_CODES.SUCCESS).json(properties);
};

/**
 * Edit your own listing. It goes back to Pending for review.
 * PUT /api/properties/:id
 * Requires: Authentication + ownership
 */
const updateMyProperty = async (req, res) => {
  const property = await Property.findOne({ _id: req.params.id, owner: req.user.id });
  const owner = await User.findById(req.user.id);
  if (!property || !owner) {
    return res.status(STATUS_CODES.NOT_FOUND).json({ message: MESSAGES.PROPERTY.NOT_FOUND });
  }

  const data = req.body || {};
  const errors = validateProperty(data, [...property.images, property.image].filter(Boolean));
  const phone = normalizePhone(data.contactPhone || owner.phone);
  if (!phone) errors.push('Enter a valid 10-digit mobile number');
  if (errors.length > 0) {
    return res.status(STATUS_CODES.BAD_REQUEST).json({ message: errors.join('. ') });
  }

  applyOwnerFields(property, data);
  try {
    await property.save();
  } catch (error) {
    if (error.name !== 'ValidationError') throw error;
    return res.status(STATUS_CODES.BAD_REQUEST).json({ message: error.message });
  }

  if (owner.phone !== phone) {
    owner.phone = phone;
    await owner.save();
  }

  res.status(STATUS_CODES.SUCCESS).json({ message: 'Listing updated!', property });
};

/**
 * Mark your own live listing as rented, or make a rented one available again
 * PATCH /api/properties/:id/rented   body: { rented: true | false }
 * Requires: Authentication + ownership
 */
const setRented = async (req, res) => {
  const rented = req.body?.rented;
  if (typeof rented !== 'boolean') {
    return res.status(STATUS_CODES.BAD_REQUEST).json({ message: "'rented' must be true or false" });
  }

  // Matching on the current status means an unapproved listing can never go live this way
  const { APPROVED, RENTED } = PROPERTY_STATUS;
  const property = await Property.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id, status: rented ? APPROVED : RENTED },
    { status: rented ? RENTED : APPROVED },
    { returnDocument: 'after' }
  );
  if (!property) {
    return res.status(STATUS_CODES.NOT_FOUND).json({
      message: rented ? 'Only a live listing can be marked as rented' : 'Only a rented listing can be made available',
    });
  }

  res.status(STATUS_CODES.SUCCESS).json({ message: 'Listing updated!', property });
};

/**
 * Delete your own listing
 * DELETE /api/properties/:id
 * Requires: Authentication + ownership
 */
const deleteMyProperty = async (req, res) => {
  const deleted = await Property.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!deleted) {
    return res.status(STATUS_CODES.NOT_FOUND).json({ message: MESSAGES.PROPERTY.NOT_FOUND });
  }
  res.status(STATUS_CODES.SUCCESS).json({ message: 'Listing deleted!' });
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
  getProperty,
  getMyProperties,
  updateMyProperty,
  setRented,
  deleteMyProperty,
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
