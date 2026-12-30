const mongoose = require("mongoose");
const { REGISTRATION_STATUSES } = require("../constants/ownerRegistration");

const ownerRegistrationSchema = new mongoose.Schema(
  {
    reference_number: { type: String, required: true, unique: true, trim: true, maxlength: 50 },
    owner_name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 150,
    },
    phone_number: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      maxlength: 20,
    },
    whatsapp_number: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      maxlength: 20,
    },
    adminUsername: { type: String, required: true, trim: true, maxlength: 64 },
    adminPasswordHash: { type: String, required: true, select: false },
    adminPasswordChangedAt: { type: Date, required: true },
    salon_name: { type: String, required: true, trim: true, maxlength: 150 },
    tagline: { type: String, trim: true, maxlength: 150},
    address: { type: String, required: true, trim: true, maxlength: 300 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    state: { type: String, required: true, trim: true, maxlength: 100 },
    pincode: { type: String, required: true, trim: true, maxlength: 12 },
    services: [
      {
        name: { type: String, required: true, trim: true, maxlength: 150 },
        duration: { type: Number, required: true, min: 1 },
        category: { type: String, required: true, trim: true, maxlength: 100 },
      },
    ],
    show_staff_selection: { type: Boolean, default: false },
    staffList: [
      {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        role: { type: String, required: true, trim: true, maxlength: 100 },
      },
    ],

    logo_url: { type: String, trim: true, maxlength: 500, default: "" },
    opening_time: { type: String, trim: true, maxlength: 20, default: "" },
    closing_time: { type: String, trim: true, maxlength: 20, default: "" },
    message: { type: String, trim: true, maxlength: 1500, default: "" },
    email_send: { type: Boolean, default: false },

    status: {
      type: Number,
      enum: Object.values(REGISTRATION_STATUSES),
      default: REGISTRATION_STATUSES.New,
    },
    consent: { type: Boolean, required: true, default: false },
    is_deleted: { type: Boolean, required: true, default: false },
  },
  { timestamps: true },
);
ownerRegistrationSchema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model(
  "OwnerRegistration",
  ownerRegistrationSchema,
  "salon_owner_registrations",
);
