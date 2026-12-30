const Joi = require("joi");
const { errorMessage } = require("../util");

function phoneNumber(label) {
  return Joi.string()
    .trim()
    .pattern(/^[0-9]{10}$/)
    .messages({
      ...errorMessage(label),
      "string.pattern.base": `${label} must contain exactly 10 digits`,
    });
}

const optionalText = (label, max) =>
  Joi.string()
    .trim()
    .max(max)
    .allow("")
    .default("")
    .messages(errorMessage(label, null, null, max));

const ownerRegistrationSchema = Joi.object({
  owner_name: Joi.string()
    .trim()
    .min(1)
    .max(100)
    .required()
    .messages(errorMessage("Owner name", null, 1, 100)),
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .max(150)
    .required()
    .messages(errorMessage("Email", null, null, 150)),
  adminUsername: Joi.string()
    .trim()
    .required()
    .messages({
      ...errorMessage("Admin username", null, 3, 64) }),
  adminPassword: Joi.string()
    .min(5)
    .max(150)
    .required()
    .messages(errorMessage("Admin password", null, 5, 150)),
  phone_number: phoneNumber("Phone number").required(),
  whatsapp_number: phoneNumber("WhatsApp number").allow("").default(""),
  salon_name: Joi.string()
    .trim()
    .min(1)
    .max(150)
    .required()
    .messages(errorMessage("Salon name", null, 1, 150)),
  tagline: optionalText("Tagline", 150),
  address: Joi.string()
    .trim()
    .min(1)
    .max(300)
    .required()
    .messages(errorMessage("Address", null, 1, 300)),
  city: Joi.string()
    .trim()
    .min(1)
    .max(100)
    .required()
    .messages(errorMessage("City", null, 1, 100)),
  state: Joi.string()
    .trim()
    .min(1)
    .max(100)
    .required()
    .messages(errorMessage("State", null, 1, 100)),
  pincode: Joi.string()
    .trim()
    .min(1)
    .max(12)
    .required()
    .messages(errorMessage("PIN code", null, 1, 12)),
  services: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().min(1).max(150).required(),
        duration: Joi.number().integer().min(1).required(),
        category: Joi.string().trim().min(1).max(100).required(),
      }),
    )
    .default([])
    .messages(errorMessage("Services")),
  show_staff_selection: Joi.boolean().default(false),
  staffList: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().min(1).max(100).required(),
        role: Joi.string().trim().min(1).max(100).required(),
      }),
    )
    .default([])
    .messages(errorMessage("Staff list")),
  logo_url: optionalText("Logo URL", 500),
  opening_time: optionalText("Opening time", 20),
  closing_time: optionalText("Closing time", 20),
  message: optionalText("Message", 1500),
  consent: Joi.boolean()
    .valid(true)
    .required()
    .messages(errorMessage("Consent", "Consent must be accepted")),
}).unknown(false);

function validateOwnerRegistration(req, res, next) {
  const { error, value } = ownerRegistrationSchema.validate(req.body, {
    abortEarly: false,
    convert: true,
  });

  if (error) {
    return next(error);
  }

  req.body = value;
  return next();
}

module.exports = { validateOwnerRegistration };
