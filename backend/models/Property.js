

const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  type: { type: String, enum: ['Flat', 'PG', 'Room', 'House'], required: true },
  bhk: { type: String, enum: ['1', '2', '3', '4', 'Studio'] },
  size: { type: Number, min: 1 }, // sq ft
  description: { type: String, trim: true, maxlength: 2000 },
  amenities: [{ type: String, trim: true }],
  address: {
    sectorOrPhase: { type: String, required: true },
    city: { type: String, required: true },
    coordinates: {
      lat: { type: Number }, // Removed 'required'
      lng: { type: Number }  // Removed 'required'
    }
  },
  monthlyRent: { type: Number, required: true },
  electricity: {
    isIncluded: { type: Boolean, default: false },
    perUnitRate: { type: Number } // Removed 'required'
  },
  rules: {
    hasCurfew: { type: Boolean, default: false },
    genderAllowed: { type: String, default: 'Anyone' }
  } ,
  // True once the owner has answered the electricity, curfew and tenant
  // questions. Older listings only hold the default values above.
  termsConfirmed: { type: Boolean, default: false },
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected', 'Rented'], 
    default: 'Pending' 
  },
  // Why an admin rejected the listing. Cleared when the owner resubmits it.
  rejectionReason: { type: String },
  images: { 
    type: [String],
    validate: [v => v.length >= 1, 'At least one image is required']
  },
  image: { 
    type: String, 
    default: null 
  }
}, { timestamps: true });

module.exports = mongoose.model('Property', PropertySchema);