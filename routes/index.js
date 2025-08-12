// Index routes
// Defines main application routes including homepage

const express = require("express");
const indexController = require("../controllers/indexController");

const router = express.Router();

router.get("/", indexController.getHome);

module.exports = router;
