const express = require("express");
const authRoutes = express.Router();
const {registerUser , loginUser } = require("../controllers/authController");
const rateLimit = require("../middlewares/rateLimiter");


authRoutes.post("/register",rateLimit,registerUser);

authRoutes.post("/login" ,rateLimit, loginUser);


module.exports = authRoutes;