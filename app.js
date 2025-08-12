// Main application entry point
// Configures Express server with middleware, routes, and error handling

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const passport = require("passport");
const flash = require("connect-flash");
const methodOverride = require("method-override");
const helmet = require("helmet");
const path = require("path");
require("dotenv").config();

// Import configurations
require("./config/passport");

// Import routes
const indexRoutes = require("./routes/index");
const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");

// Import middlewares
const flashMiddleware = require("./middlewares/flash");

const app = express();

// Database connection
require("./config/db");

// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
        ],
        scriptSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
        ],
        imgSrc: ["'self'", "data:", "blob:"],
        fontSrc: ["'self'", "https://cdn.jsdelivr.net"],
      },
    },
  })
);

// Body parsing middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method override for PUT and DELETE requests
app.use(methodOverride("_method"));

// Static files
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Session configuration with fallbacks
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback-secret-key",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI || "mongodb://localhost:27017/blog-app",
    }),
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
    },
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Flash messages
app.use(flash());
app.use(flashMiddleware);

// Global variables
app.use((req, res, next) => {
  res.locals.user = req.user;
  res.locals.isAuthenticated = req.isAuthenticated();
  next();
});

// Routes
app.use("/", indexRoutes);
app.use("/auth", authRoutes);
app.use("/posts", postRoutes);

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).render("layouts/layout", {
    title: "Page Not Found",
    body: `
            <div class="container text-center mt-5">
                <h1 class="display-1">404</h1>
                <p class="fs-3"><span class="text-danger">Oops!</span> Page not found.</p>
                <p class="lead">The page you're looking for doesn't exist.</p>
                <a href="/" class="btn btn-primary">Go Home</a>
            </div>
        `,
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).render("layouts/layout", {
    title: "Server Error",
    body: `
            <div class="container text-center mt-5">
                <h1 class="display-1">500</h1>
                <p class="fs-3"><span class="text-danger">Oops!</span> Something went wrong.</p>
                <p class="lead">We're working to fix this issue.</p>
                <a href="/" class="btn btn-primary">Go Home</a>
            </div>
        `,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
