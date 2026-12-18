const express = require("express");
const authRoutes = express.Router();
const {registerUser , loginUser } = require("../controllers/authController");
const authLimit = require("../middlewares/authLimiter");


authRoutes.post("/register",authLimit,registerUser);

authRoutes.post("/login" ,authLimit, loginUser);


module.exports = authRoutes;