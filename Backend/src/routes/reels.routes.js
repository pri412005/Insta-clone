import express from "express";
import { reelUpload } from "../middleware/reelUpload.js";
import { createReel, getReels, toggleReelLike, addReelComment, getReelComments, deleteReel, toggleSaveReel, getSavedReels,getUserReels } from "../controller/reel.controller.js";
import identifyUser from "../middleware/auth.middleware.js";

const reelRoutes = express.Router();

reelRoutes.post(
    "/create",
    identifyUser,
    reelUpload.single("video"),
    createReel
);
reelRoutes.get("/", identifyUser, getReels);
reelRoutes.post("/:reelId/like", identifyUser, toggleReelLike);
reelRoutes.post("/:reelId/comment", identifyUser, addReelComment);
reelRoutes.get("/:reelId/comments", identifyUser, getReelComments);
reelRoutes.delete("/:reelId", identifyUser, deleteReel);
reelRoutes.post("/:reelId/save", identifyUser, toggleSaveReel);
reelRoutes.get("/saved", identifyUser, getSavedReels);
reelRoutes.get("/user/:userId", identifyUser, getUserReels);

export default reelRoutes;