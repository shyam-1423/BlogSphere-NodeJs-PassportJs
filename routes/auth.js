// Authentication routes
// Defines routes for user authentication and profile management

const express = require("express");
const passport = require("passport");
const { body } = require("express-validator");
const multer = require("multer");
const path = require("path");
const authController = require("../controllers/authController");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

// Multer configuration for profile images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "profile-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only JPG, JPEG, and PNG images are allowed"));
    }
  },
});

// Validation middleware
const loginValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

const registerValidation = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
];

const profileValidation = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please enter a valid email"),
];

// Routes
router.get("/login", authController.getLogin);
router.post("/login", loginValidation, authController.postLogin);

router.get("/register", authController.getRegister);
router.post(
  "/register",
  upload.single("profileImage"),
  registerValidation,
  authController.postRegister
);

router.get("/profile", requireAuth, authController.getProfile);
router.put(
  "/profile",
  requireAuth,
  upload.single("profileImage"),
  profileValidation,
  authController.updateProfile
);

router.post("/logout", authController.logout);

module.exports = router;
