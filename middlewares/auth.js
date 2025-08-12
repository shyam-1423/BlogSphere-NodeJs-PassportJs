// Authentication middleware
// Provides authentication checks and redirects

// Middleware to require authentication
exports.requireAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash("error", "Please log in to access this page");
  res.redirect("/auth/login");
};

// Middleware to redirect if already authenticated
exports.requireGuest = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return next();
  }
  res.redirect("/");
};

// Middleware to require admin role
exports.requireAdmin = (req, res, next) => {
  if (req.isAuthenticated() && req.user.isAdmin) {
    return next();
  }
  req.flash("error", "Admin access required");
  res.redirect("/");
};
