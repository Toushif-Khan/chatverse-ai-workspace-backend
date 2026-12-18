const express = require("express");
const messageRoutes = express.Router({mergeParams:true});
const {createMsg,getMsg,getOneMsg,deleteMsg}= require("../controllers/messageController");
const  authMiddleware = require("../middlewares/authMiddleware");
const rateLimit = require("../middlewares/rateLimiter");


messageRoutes.post("/",authMiddleware,rateLimit,createMsg);
messageRoutes.get("/",authMiddleware,rateLimit,getMsg);
messageRoutes.get("/:id",authMiddleware,rateLimit,getOneMsg);
messageRoutes.delete("/:id",authMiddleware,rateLimit,deleteMsg);

  
module.exports = messageRoutes;