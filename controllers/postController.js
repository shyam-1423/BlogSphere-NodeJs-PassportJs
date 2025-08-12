// Post controller
// Handles blog post CRUD operations with image management

const { validationResult } = require("express-validator");
const Post = require("../models/Post");
const slugify = require("../utils/slugify");
const fs = require("fs");
const path = require("path");

// Get all posts with pagination and search
exports.getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit; // Fixed: removed backslash
    const search = req.query.search || "";

    let query = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const posts = await Post.find(query)
      .populate("author", "name profileImage") // Added profileImage for UI
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.render("posts/index", {
      title: "All Posts",
      posts,
      currentPage: page,
      totalPages,
      search,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      nextPage: page + 1,
      prevPage: page - 1,
    });
  } catch (error) {
    console.error("Get posts error:", error);
    req.flash("error", "Failed to load posts");
    res.redirect("/");
  }
};

// Get single post by slug
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug }).populate(
      "author",
      "name profileImage"
    );

    if (!post) {
      req.flash("error", "Post not found");
      return res.redirect("/posts");
    }

    res.render("posts/show", {
      title: post.title,
      post,
    });
  } catch (error) {
    console.error("Get post error:", error);
    req.flash("error", "Failed to load post");
    res.redirect("/posts");
  }
};

// Render new post form
exports.getNewPost = (req, res) => {
  res.render("posts/new", { title: "Create New Post" });
};

// Create new post
exports.createPost = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      req.flash("error", errors.array()[0].msg);
      return res.redirect("/posts/new");
    }

    const { title, content } = req.body;
    const slug = slugify(title);

    // Check if slug already exists
    const existingPost = await Post.findOne({ slug });
    if (existingPost) {
      req.flash("error", "A post with this title already exists");
      return res.redirect("/posts/new");
    }

    const post = new Post({
      title,
      slug,
      content,
      coverImage: req.file ? req.file.filename : null,
      author: req.user._id, // Fixed: removed backslash
    });

    await post.save();

    req.flash("success", "Post created successfully!");
    res.redirect(`/posts/${post.slug}`); // Fixed: removed backslashes
  } catch (error) {
    console.error("Create post error:", error);
    req.flash("error", "Failed to create post");
    res.redirect("/posts/new");
  }
};

// Render edit post form
exports.getEditPost = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug });

    if (!post) {
      req.flash("error", "Post not found");
      return res.redirect("/posts");
    }

    // Check if user owns the post or is admin
    if (
      post.author.toString() !== req.user._id.toString() && // Fixed: removed backslash
      !req.user.isAdmin
    ) {
      req.flash("error", "You can only edit your own posts");
      return res.redirect("/posts");
    }

    res.render("posts/edit", {
      title: "Edit Post",
      post,
    });
  } catch (error) {
    console.error("Get edit post error:", error);
    req.flash("error", "Failed to load post for editing");
    res.redirect("/posts");
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      req.flash("error", errors.array()[0].msg);
      return res.redirect(`/posts/edit/${req.params.slug}`); // Fixed: removed backslashes
    }

    const post = await Post.findOne({ slug: req.params.slug });

    if (!post) {
      req.flash("error", "Post not found");
      return res.redirect("/posts");
    }

    // Check if user owns the post or is admin
    if (
      post.author.toString() !== req.user._id.toString() && // Fixed: removed backslash
      !req.user.isAdmin
    ) {
      req.flash("error", "You can only edit your own posts");
      return res.redirect("/posts");
    }

    const { title, content } = req.body;
    let newSlug = post.slug;

    // Update slug if title changed
    if (title !== post.title) {
      newSlug = slugify(title);
      const existingPost = await Post.findOne({
        slug: newSlug,
        _id: { $ne: post._id }, // Fixed: removed backslashes
      });
      if (existingPost) {
        req.flash("error", "A post with this title already exists");
        return res.redirect(`/posts/edit/${req.params.slug}`); // Fixed: removed backslashes
      }
    }

    // Handle image update
    if (req.file) {
      // Delete old image
      if (post.coverImage) {
        const oldImagePath = path.join(
          __dirname, // Fixed: removed backslashes
          "../uploads",
          post.coverImage
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      post.coverImage = req.file.filename;
    }

    // Update post
    post.title = title;
    post.slug = newSlug;
    post.content = content;

    await post.save();

    req.flash("success", "Post updated successfully!");
    res.redirect(`/posts/${post.slug}`); // Fixed: removed backslashes
  } catch (error) {
    console.error("Update post error:", error);
    req.flash("error", "Failed to update post");
    res.redirect(`/posts/edit/${req.params.slug}`); // Fixed: removed backslashes
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug });

    if (!post) {
      req.flash("error", "Post not found");
      return res.redirect("/posts");
    }

    // Check if user owns the post or is admin
    if (
      post.author.toString() !== req.user._id.toString() && // Fixed: removed backslash
      !req.user.isAdmin
    ) {
      req.flash("error", "You can only delete your own posts");
      return res.redirect("/posts");
    }

    // Delete associated image
    if (post.coverImage) {
      const imagePath = path.join(__dirname, "../uploads", post.coverImage); // Fixed: removed backslashes
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Post.findByIdAndDelete(post._id); // Fixed: removed backslash

    req.flash("success", "Post deleted successfully!");
    res.redirect("/posts");
  } catch (error) {
    console.error("Delete post error:", error);
    req.flash("error", "Failed to delete post");
    res.redirect("/posts");
  }
};
