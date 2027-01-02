import Imagekit, { toFile } from "@imagekit/nodejs";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import reelModel from "../model/reel.model.js";
import authModel from "../model/auth.model.js";

const imagekit = new Imagekit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

export const createReel = asyncHandler(async (req, res, next) => {

    if (!req.file) {
        return next(new AppError("Video is required", 400));
    }

    const { caption } = req.body;

    const fileName = `reel_${Date.now()}.mp4`;

    const uploaded = await imagekit.files.upload({
        file: await toFile(
            Buffer.from(req.file.buffer),
            fileName
        ),
        fileName,
        folder: "reels"
    });

    let reel;

    try {
        reel = await reelModel.create({
            user: req.user.id,
            caption: caption || "",
            videoUrl: uploaded.url,
            videoFileId: uploaded.fileId
        });
    } catch (error) {
        try {
            await imagekit.files.deleteFile(uploaded.fileId);
        } catch (cleanupError) {
            console.error("Reel cleanup failed:", cleanupError);
        }

        throw error;
    }

    res.status(201).json({
        success: true,
        message: "Reel uploaded successfully",
        data: reel
    });
});
export const getReels = asyncHandler(async (req, res) => {
    const user = await authModel.findById(req.user.id)
        .select("savedReels");

    const reels = await reelModel.find()
        .populate("user", "username profileImage")
        .sort({ createdAt: -1 });

    const savedIds = user.savedReels.map(id => id.toString());
    const userId = req.user.id.toString();

    const updatedReels = reels.map(reel => ({
        ...reel.toObject(),

        saved: savedIds.includes(reel._id.toString()),

        liked: reel.likes.some(
            id => id.toString() === userId
        ),

        likesCount: reel.likes.length
    }));

    res.status(200).json({
        success: true,
        data: updatedReels
    });
});
export const toggleReelLike = asyncHandler(async (req, res, next) => {
    const { reelId } = req.params;

    const reel = await reelModel.findById(reelId);

    if (!reel) {
        return next(new AppError("Reel not found", 404));
    }

    const userId = req.user.id;
    const alreadyLiked = reel.likes.some(id => id.toString() === userId);

    if (alreadyLiked) {
        reel.likes.pull(userId);
    } else {
        reel.likes.push(userId);
    }

    await reel.save();

    res.status(200).json({
        success: true,
        liked: !alreadyLiked,
        likesCount: reel.likes.length
    });
});
export const addReelComment = asyncHandler(async (req, res, next) => {
    const { reelId } = req.params;
    const { text } = req.body;

    if (!text?.trim()) {
        return next(new AppError("Comment is required", 400));
    }

    const reel = await reelModel.findById(reelId);

    if (!reel) {
        return next(new AppError("Reel not found", 404));
    }

    reel.comments.push({
        user: req.user.id,
        text: text.trim()
    });

    await reel.save();

    res.status(201).json({
        success: true,
        message: "Comment added",
        commentsCount: reel.comments.length
    });
});
export const getReelComments = asyncHandler(async (req, res, next) => {
    const { reelId } = req.params;

    const reel = await reelModel.findById(reelId)
        .populate("comments.user", "username profileImage");

    if (!reel) {
        return next(new AppError("Reel not found", 404));
    }

    res.status(200).json({
        success: true,
        data: reel.comments
    });
});
export const deleteReel = asyncHandler(async (req, res, next) => {
    const { reelId } = req.params;

    const reel = await reelModel.findById(reelId);

    if (!reel) {
        return next(new AppError("Reel not found", 404));
    }

    if (reel.user.toString() !== req.user.id) {
        return next(new AppError("You are not allowed to delete this reel", 403));
    }

    try {
        await imagekit.files.deleteFile(reel.videoFileId);
    } catch (err) {
        console.log("Video delete failed:", err.message);
    }

    await reel.deleteOne();

    res.status(200).json({
        success: true,
        message: "Reel deleted successfully"
    });
});
export const toggleSaveReel = asyncHandler(async (req, res, next) => {
    const { reelId } = req.params;

    const reel = await reelModel.findById(reelId);

    if (!reel) {
        return next(new AppError("Reel not found", 404));
    }

    const user = await authModel.findById(req.user.id);

    const alreadySaved = user.savedReels.includes(reelId);

    if (alreadySaved) {
        user.savedReels.pull(reelId);
    } else {
        user.savedReels.push(reelId);
    }

    await user.save();

    res.status(200).json({
        success: true,
        saved: !alreadySaved
    });
});
export const getSavedReels = asyncHandler(async (req, res, next) => {
    const user = await authModel.findById(req.user.id)
        .populate({
            path: "savedReels",
            populate: {
                path: "user",
                select: "username profileImage"
            }
        });

    if (!user) {
        return next(new AppError("User not found", 404));
    }

    res.status(200).json({
        success: true,
        data: user.savedReels
    });
});
export const getUserReels = asyncHandler(async (req, res) => {
    const reels = await reelModel.find({ user: req.params.userId })
        .populate("user", "username profileImage")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        data: reels
    });
});