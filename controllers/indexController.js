// Index controller
// Handles homepage rendering with recent posts

const Post = require("../models/Post");

// Render homepage
exports.getHome = async (req, res) => {
  try {
    const recentPosts = await Post.find()
      .populate("author", "name profileImage")
      .sort({ createdAt: -1 })
      .limit(6);

    res.render("layouts/layout", {
      title: "Home",
      body: `
                <div class="hero-section mb-5">
                    <div class="container">
                        <div class="row align-items-center">
                            <div class="col-lg-6">
                                <h1 class="display-4 fw-bold mb-4">Welcome to <span class="text-primary">BlogApp</span></h1>
                                <p class="lead mb-4">Share your thoughts, ideas, and stories with the world. Create beautiful blog posts with rich content and images.</p>
                                ${
                                  !req.user
                                    ? `
                                <div class="d-flex gap-3">
                                    <a href="/auth/register" class="btn btn-primary btn-lg">Get Started</a>
                                    <a href="/auth/login" class="btn btn-outline-light btn-lg">Sign In</a>
                                </div>
                                `
                                    : `
                                <div class="d-flex gap-3">
                                    <a href="/posts/new" class="btn btn-primary btn-lg">Write a Post</a>
                                    <a href="/posts" class="btn btn-outline-light btn-lg">Browse Posts</a>
                                </div>
                                `
                                }
                            </div>
                            <div class="col-lg-6">
                                <div class="hero-image">
                                    <i class="bi bi-journal-text display-1 text-primary"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                ${
                  recentPosts.length > 0
                    ? `
                <div class="container">
                    <h2 class="mb-4">Recent Posts</h2>
                    <div class="row">
                        ${recentPosts
                          .map(
                            (post) => `
                            <div class="col-md-6 col-lg-4 mb-4">
                                <div class="card h-100 glass-effect">
                                    ${
                                      post.coverImage
                                        ? `
                                        <img src="/uploads/${post.coverImage}" class="card-img-top" style="height: 200px; object-fit: cover;" alt="${post.title}">
                                    `
                                        : ""
                                    }
                                    <div class="card-body d-flex flex-column">
                                        <h5 class="card-title">${
                                          post.title
                                        }</h5>
                                        <p class="card-text flex-grow-1">${post.content.substring(
                                          0,
                                          100
                                        )}...</p>
                                        <div class="mt-auto">
                                            <small class="text-muted d-block">By ${
                                              post.author.name
                                            }</small>
                                            <small class="text-muted">${new Date(
                                              post.createdAt
                                            ).toLocaleDateString()}</small>
                                            <div class="mt-2">
                                                <a href="/posts/${
                                                  post.slug
                                                }" class="btn btn-primary btn-sm">Read More</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `
                          )
                          .join("")}
                    </div>
                    <div class="text-center mt-4">
                        <a href="/posts" class="btn btn-outline-primary">View All Posts</a>
                    </div>
                </div>
                `
                    : ""
                }
            `,
    });
  } catch (error) {
    console.error("Homepage error:", error);
    res.render("layouts/layout", {
      title: "Home",
      body: `
                <div class="container text-center mt-5">
                    <h1>Welcome to BlogApp</h1>
                    <p class="lead">Your platform for sharing amazing stories</p>
                    <a href="/posts" class="btn btn-primary">Browse Posts</a>
                </div>
            `,
    });
  }
};
