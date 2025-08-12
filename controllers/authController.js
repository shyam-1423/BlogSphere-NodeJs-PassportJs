// Authentication controller
// Handles user registration, login, logout, and profile management

const bcrypt = require("bcrypt");
const passport = require("passport"); // Make sure this is imported
const { validationResult } = require("express-validator");
const User = require("../models/User");
const fs = require("fs");
const path = require("path");

// Render login page
exports.getLogin = (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect("/");
  }
  res.render("auth/login", { title: "Login" });
};

// Handle login - CORRECTED VERSION
exports.postLogin = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    req.flash("error", errors.array()[0].msg);
    return res.redirect("/auth/login");
  }

  // Use passport.authenticate instead of req.authenticate
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      req.flash("error", info.message);
      return res.redirect("/auth/login");
    }
    req.logIn(user, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", "Welcome back!");
      return res.redirect("/");
    });
  })(req, res, next); // Don't forget to call the middleware
};

// Render register page
exports.getRegister = (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect("/");
  }
  res.render("auth/register", { title: "Register" });
};

// Handle registration
exports.postRegister = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      req.flash("error", errors.array()[0].msg);
      return res.redirect("/auth/register");
    }

    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      req.flash("error", "Email already registered");
      return res.redirect("/auth/register");
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      profileImage: req.file ? req.file.filename : null,
    });

    await user.save();

    // Auto login after registration
    req.logIn(user, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", "Registration successful! Welcome!");
      res.redirect("/");
    });
  } catch (error) {
    console.error("Registration error:", error);
    req.flash("error", "Registration failed. Please try again.");
    res.redirect("/auth/register");
  }
};

// Render profile page
exports.getProfile = (req, res) => {
  res.render("auth/profile", { title: "Profile" });
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      req.flash("error", errors.array()[0].msg);
      return res.redirect("/auth/profile");
    }

    const { name, email } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      req.flash("error", "User not found");
      return res.redirect("/auth/profile");
    }

    // Check if email is taken by another user
    if (email !== user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        req.flash("error", "Email already taken");
        return res.redirect("/auth/profile");
      }
    }

    // Handle profile image update
    if (req.file) {
      // Delete old profile image
      if (user.profileImage) {
        const oldImagePath = path.join(
          __dirname,
          "../uploads",
          user.profileImage
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      user.profileImage = req.file.filename;
    }

    // Update user fields
    user.name = name;
    user.email = email.toLowerCase();

    await user.save();

    req.flash("success", "Profile updated successfully!");
    res.redirect("/auth/profile");
  } catch (error) {
    console.error("Profile update error:", error);
    req.flash("error", "Failed to update profile");
    res.redirect("/auth/profile");
  }
};

// Handle logout
exports.logout = (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error("Logout error:", err);
    }
    req.flash("success", "You have been logged out");
    res.redirect("/");
  });
};