require("dotenv").config();

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env.example") });

const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDatabase = require("./config/database");
const ownerRegistrationRoutes = require("./routes/ownerRegistrationRoutes");
const express = require("express");
const {ValidationError} = require("express-validation");

const app = express();
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json());

const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many submissions. Please try again later." }
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Salon owner registration API is running." });
});

app.use("/api/owner-registrations", registrationLimiter, ownerRegistrationRoutes);

// app.use((err, req, res, next) => {
//   console.error(err);
//   res.status(500).json({
//     success: false,
//     message: "Something went wrong while submitting your registration."
//   });
// });

app.use((err, req, res, next) => {
  if (err instanceof ValidationError) {
    const messages = Object.values(err.details || {})
      .flat()
      .map((detail) => detail.message);
    return res.status(err.statusCode || 400).json({ success: false, messages });
  }

  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      messages: err.details.map((detail) => detail.message),
    });
  }

  if (err.name === "ValidationError" && err.errors) {
    return res.status(400).json({
      success: false,
      messages: Object.values(err.errors).map((validationError) => validationError.message),
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A salon, username, email, phone, or reference with these details already exists.",
    });
  }

  if (err.code === 20 || err.codeName === "IllegalOperation") {
    console.error("Atomic registration requires MongoDB replica-set or sharded-cluster transactions:", err.message);
    return res.status(503).json({
      success: false,
      message: "Atomic salon registration requires MongoDB transactions. Configure MongoDB as a replica set or sharded cluster.",
    });
  }

  console.error(err);
  return res.status(500).json({
    success: false,
    message: "Something went wrong while submitting your registration.",
  });
});
const port = Number(process.env.PORT) || 8000;

connectDatabase()
  .then(() => app.listen(port, () => console.log(`API running at http://localhost:${port}`)))
  .catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
