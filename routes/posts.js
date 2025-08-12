// Post routes
// Defines routes for blog post CRUD operations

const express = require("express");
const { body } = require("express-validator");
const multer = require("multer");
const path = require("path");
const postController = require("../controllers/postController");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

// Multer configuration for post images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "post-" + uniqueSuffix + path.extname(file.originalname));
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
const postValidation = [
  body("title")
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage("Title must be between 5 and 200 characters"),
  body("content")
    .trim()
    .isLength({ min: 10 })
    .withMessage("Content must be at least 10 characters long"),
];
// Add this temporary debug route at the top of your routes
router.get("/debug", async (req, res) => {
  try {
    const Post = require("../models/Post");
    const posts = await Post.find().populate("author", "name");
    res.json({
      totalPosts: posts.length,
      posts: posts.map((p) => ({
        title: p.title,
        slug: p.slug,
        author: p.author ? p.author.name : "No author",
        createdAt: p.createdAt,
      })),
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

// Routes
router.get("/", postController.getPosts);
router.get("/new", requireAuth, postController.getNewPost);
router.post(
  "/",
  requireAuth,
  upload.single("coverImage"),
  postValidation,
  postController.createPost
);

router.get("/edit/:slug", requireAuth, postController.getEditPost);
router.put(
  "/:slug",
  requireAuth,
  upload.single("coverImage"),
  postValidation,
  postController.updatePost
);
router.delete("/:slug", requireAuth, postController.deletePost);

router.get("/:slug", postController.getPost);

module.exports = router;
