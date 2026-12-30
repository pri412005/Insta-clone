import express from "express";
import identifyUser from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.js";
import {
    createStory,
    getMyStories,
    getStoryFeed
} from "../controller/story.controller.js";


const storyRoutes = express.Router();
storyRoutes.post(
    "/create",
    identifyUser,
    upload.single("image"),
    createStory
);
storyRoutes.get("/", identifyUser, getMyStories);
storyRoutes.get("/feed", identifyUser, getStoryFeed);


export default storyRoutes;