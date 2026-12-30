import Imagekit, { toFile } from "@imagekit/nodejs";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import storyModel from "../model/story.model.js";

const imagekit = new Imagekit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});


export const createStory = asyncHandler(async (req, res, next) => {

    // 1. Check image
    if (!req.file) {
        return next(new AppError("Image is required", 400));
    }

    // 2. Check image type
    if (!req.file.mimetype.startsWith("image/")) {
        return next(new AppError("Only image files are allowed", 400));
    }

    // 3. Get overlay data from request body
    let textOverlays = [];
    let emojiOverlays = [];

    try {
        textOverlays = req.body.textOverlays
            ? JSON.parse(req.body.textOverlays)
            : [];

        emojiOverlays = req.body.emojiOverlays
            ? JSON.parse(req.body.emojiOverlays)
            : [];

    } catch (error) {
        return next(new AppError("Invalid overlay data", 400));
    }

    // 4. Upload image to ImageKit
    const fileName = `story_${Date.now()}.jpg`;

    const uploaded = await imagekit.files.upload({
        file: await toFile(
            Buffer.from(req.file.buffer),
            fileName
        ),
        fileName,
        folder: "story_images"
    });

    // 5. Save story in MongoDB
    let story;

    try {
        story = await storyModel.create({
            user: req.user.id,
            imageUrl: uploaded.url,
            imageFileId: uploaded.fileId,
            textOverlays,
            emojiOverlays,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

    } catch (error) {

        // MongoDB failure par ImageKit image delete karo
        try {
            await imagekit.files.deleteFile(uploaded.fileId);
        } catch (cleanupError) {
            console.error(
                "Story image cleanup failed:",
                uploaded.fileId,
                cleanupError
            );
        }

        throw error;
    }

    // 6. Success response
    res.status(201).json({
        status: true,
        message: "Story created successfully",
        data: story
    });
});
export const getMyStories = asyncHandler(async (req, res) => {

    const stories = await storyModel.find({
        user: req.user.id,
        expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    res.status(200).json({
        status: true,
        data: stories
    });
});
export const getStoryFeed = asyncHandler(async (req, res) => {

    const stories = await storyModel.find({
        expiresAt: { $gt: new Date() }
    })
        .populate("user", "username profileImage")
        .sort({ createdAt: 1 });

    res.status(200).json({
        status: true,
        stories
    });
});

