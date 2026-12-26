import express from "express";
import identifyUser from "../middleware/auth.middleware.js";
import multer from "multer";
import { createPost, getUserPosts, getPostDetailsController, getFeed, deletePost, toggleLikePost, toggleSavePost, getExploreFeed, getSuggestedUsers } from "../controller/post.controller.js";
import { validate } from "../middleware/validator.middleware.js";
import { createPostValidator } from "../validators/post.validator.js";

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/avif"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only image files allowed"));
    }
};

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 10
    }
});
const postRoutes = express.Router();

postRoutes.post(
    "/create",
    identifyUser,
    upload.array("images"),
    createPostValidator,
    validate,
    createPost
);
postRoutes.delete("/delete/:postId", identifyUser, deletePost)
postRoutes.get("/", identifyUser, getUserPosts)
postRoutes.get("/details/:postid", identifyUser, getPostDetailsController)
postRoutes.post("/like/:postid", identifyUser, toggleLikePost)
postRoutes.get("/feed", identifyUser, getFeed)
postRoutes.post("/:postId/save", identifyUser, toggleSavePost);
postRoutes.get("/explore", identifyUser, getExploreFeed);
postRoutes.get("/suggested", identifyUser, getSuggestedUsers)


export default postRoutes