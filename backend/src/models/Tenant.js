const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 80,
    },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    tagline: { type: String, trim: true, maxlength: 150, default: "" },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    logoUrl: { type: String, trim: true, maxlength: 500, default: "" },
    openingTime: { type: String, trim: true, maxlength: 20, default: "" },
    closingTime: { type: String, trim: true, maxlength: 20, default: "" },
    showStaffSelection: { type: Boolean, required: true, default: false },
    whatsappNumber: { type: String, trim: true, maxlength: 20, default: "" },
    themeClass: { type: String, required: true, trim: true, maxlength: 100 },
    services: [
      {
        name: { type: String, required: true, trim: true, maxlength: 150 },
        duration: { type: Number, required: true, min: 1 },
        category: { type: String, required: true, trim: true, maxlength: 100 },
      },
    ],
    staffList: [
      {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        role: { type: String, required: true, trim: true, maxlength: 100 },
      },
    ],
    adminUsername: { type: String, required: true, trim: true, maxlength: 64 },
    adminPasswordHash: { type: String, required: true, select: false },
    adminPasswordChangedAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "tenants" },
);

module.exports = mongoose.model("Tenant", tenantSchema);
