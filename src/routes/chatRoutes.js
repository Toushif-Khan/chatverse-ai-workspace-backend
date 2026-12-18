const express = require("express");
const chatRoutes = express.Router({mergeParams:true});
const {createChat,getChat,getOneChat,updateChat,deleteChat} = require("../controllers/chatController")
const authMiddleware = require("../middlewares/authMiddleware");
const rateLimit = require("../middlewares/rateLimiter");

chatRoutes.post("/",authMiddleware,rateLimit,createChat);
chatRoutes.get("/",authMiddleware,rateLimit,getChat);
chatRoutes.get("/:id",authMiddleware,rateLimit,getOneChat);
chatRoutes.put("/:id",authMiddleware,rateLimit,updateChat);
chatRoutes.delete("/:id",authMiddleware,rateLimit,deleteChat);

module.exports = chatRoutes;      