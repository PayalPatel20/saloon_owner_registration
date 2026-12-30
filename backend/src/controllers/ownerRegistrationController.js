const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const OwnerRegistration = require("../models/OwnerRegistration");
const Tenant = require("../models/Tenant");
const { sendRegistrationConfirmation } = require("../services/emailService");

function createTenantSlug(salonName) {
  const slug = salonName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

  if (!slug) {
    throw new Error("Salon name cannot be converted into a tenant URL slug.");
  }

  return slug;
}

function formatPhoneNumber(phoneNumber) {
  return phoneNumber.startsWith("+") ? phoneNumber : `+91${phoneNumber}`;
}

async function timeAsync(label, operation) {
  console.time(label);
  try {
    return await operation();
  } finally {
    console.timeEnd(label);
  }
}

function sendRegistrationConfirmationInBackground(registration, slug) {
  setImmediate(() => {
    void (async () => {
      const timingPrefix = `RegistrationEmail ${registration.reference_number}`;

      try {
        await timeAsync(
          `${timingPrefix} - sendMail`,
          () => sendRegistrationConfirmation(registration, slug),
        );
      } catch (emailError) {
        console.error("Registration saved, but confirmation email failed:", emailError);
        return;
      }

      try {
        const updateResult = await timeAsync(
          `${timingPrefix} - update email_send`,
          () =>
            OwnerRegistration.updateOne(
              { _id: registration._id },
              { $set: { email_send: true } },
            ),
        );
        if (updateResult.matchedCount !== 1) {
          throw new Error("Could not find the owner registration to update email_send.");
        }
      } catch (statusError) {
        console.error("Email sent, but registration email_send status could not be saved:", statusError);
      }
    })();
  });
}

async function createOwnerRegistration(req, res, next) {
  let session;
  try {
    const {
      owner_name,
      email,
      adminUsername,
      adminPassword,
      phone_number,
      whatsapp_number,
      salon_name,
      tagline,
      address,
      city,
      state,
      pincode,
      services,
      show_staff_selection,
      staffList,
      logo_url,
      opening_time,
      closing_time,
      message,
      consent,
    } = req.body;
    const referenceNumber = `SAL-${Date.now().toString().slice(-8)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const adminPasswordChangedAt = new Date();
    const slug = createTenantSlug(salon_name);
    const showStaffSelection = show_staff_selection;
    const visibleStaffList = showStaffSelection ? staffList : [];
    const payload = {
      reference_number: referenceNumber,
      owner_name,
      email,
      adminUsername,
      adminPasswordHash: hashedPassword,
      adminPasswordChangedAt,
      phone_number,
      whatsapp_number,
      salon_name,
      tagline,
      address,
      city,
      state,
      pincode,
      services,
      show_staff_selection,
      staffList: visibleStaffList,
      logo_url,
      opening_time,
      closing_time,
      message,
      consent,
      email_send: false,
      is_deleted: false,
    };

    const tenant = {
      slug,
      name: salon_name,
      tagline,
      phone: formatPhoneNumber(phone_number),
      address: address,
      logoUrl: logo_url,
      openingTime: opening_time,
      closingTime: closing_time,
      showStaffSelection,
      whatsappNumber: formatPhoneNumber(
        whatsapp_number || phone_number,
      ),
      themeClass: `theme-${slug.split("-")[0]}`,
      services,
      staffList: visibleStaffList,
      adminUsername,
      adminPasswordHash: hashedPassword,
      adminPasswordChangedAt,
    };
    let registration;
    const transactionTimer = `OwnerRegistrationTransaction ${referenceNumber}`;
    console.time(transactionTimer);
    try {
      session = await mongoose.startSession();
      await session.withTransaction(async () => {
        [registration] = await OwnerRegistration.create([payload], { session });
        await Tenant.create([tenant], { session });
      });
    } finally {
      console.timeEnd(transactionTimer);
    }

    sendRegistrationConfirmationInBackground(registration, slug);

    return res.status(201).json({
      success: true,
      message:
        "Your salon registration enquiry has been submitted successfully.",
      reference_number: registration.reference_number,
      tenant_slug: slug,
      email_sent: false,
      email_status_saved: false,
      email_pending: true,
      email_message: "Your registration was saved. The confirmation email is being sent.",
    });
  } catch (error) {
    console.log("Error in createOwnerRegistration:", error);
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

module.exports = { createOwnerRegistration, createTenantSlug, formatPhoneNumber };