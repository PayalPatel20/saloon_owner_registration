const express = require("express");
const { createOwnerRegistration } = require("../controllers/ownerRegistrationController");
const { validateOwnerRegistration } = require("../validation/ownerRegistrationValidation");

const router = express.Router();

router.post("/", validateOwnerRegistration, createOwnerRegistration);

module.exports = router;
