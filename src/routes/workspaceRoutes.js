const express = require("express");
const workspaceRoutes = express.Router();
const {createWorkspace , getWorkspace , getOneWorkspace ,updateWorspace,deleteWorkspace} = require("../controllers/workspaceController");
const authMiddleware = require("../middlewares/authMiddleware");
const rateLimit = require("../middlewares/rateLimiter");

workspaceRoutes.post("/",authMiddleware,rateLimit,createWorkspace);
workspaceRoutes.get("/",authMiddleware,rateLimit,getWorkspace);
workspaceRoutes.get("/:id",authMiddleware,rateLimit,getOneWorkspace);
workspaceRoutes.put("/:id",authMiddleware,rateLimit,updateWorspace);
workspaceRoutes.delete("/:id",authMiddleware,rateLimit,deleteWorkspace);


module.exports = workspaceRoutes;
