import postModel from "../model/post.model.js";
import likeModel from "../model/like.model.js";
import Imagekit, { toFile } from "@imagekit/nodejs";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { addLikeInfoToPosts } from "../utils/addLikeInfoToPosts.js";
import authModel from '../model/auth.model.js'
import notificationModel from "../model/notification.model.js";
import { io } from "../../server.js";
import followModel from "../model/follow.model.js";
import mongoose from "mongoose";
import ReelModel from "../model/reel.model.js";

const imagekit = new Imagekit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
})

export const createPost = asyncHandler(async (req, res, next) => {

    // 1. Sabhi images parallel upload karo
    const results = await Promise.allSettled(
        req.files.map(async (file, i) => {

            const uploaded = await imagekit.files.upload({
                file: await toFile(
                    Buffer.from(file.buffer),
                    `post_${Date.now()}_${i}.jpg`
                ),
                fileName: `post_${Date.now()}_${i}.jpg`,
                folder: "user_image",
            });

            return uploaded;
        })
    );

    // 2. Successful uploads alag karo
    const uploaded = results
        .filter(result => result.status === "fulfilled")
        .map(result => result.value);

    // 3. Failed uploads check karo
    const failed = results.some(
        result => result.status === "rejected"
    );

    // 4. Uploaded images delete karne ka function
    const cleanup = async () => {

        const cleanupResults = await Promise.allSettled(
            uploaded.map(image =>
                imagekit.files.deleteFile(image.fileId)
            )
        );

        cleanupResults.forEach((result, index) => {
            if (result.status === "rejected") {
                console.error(
                    "Image cleanup failed:",
                    uploaded[index].fileId,
                    result.reason
                );
            }
        });
    };

    // 5. Agar koi image upload fail hui
    if (failed) {
        await cleanup();

        return next(
            new AppError("Image upload failed", 502)
        );
    }

    // 6. MongoDB mein post create karo
    let post;

    try {
        post = await postModel.create({
            caption: req.body.caption,
            images: uploaded.map(image => image.url),
            user: req.user.id
        });

    } catch (error) {

        // MongoDB failure par ImageKit images delete karo
        await cleanup();

        throw error;
    }

    // 7. Success response
    res.status(201).json({
        status: true,
        message: "Post created successfully",
        data: post
    });

});
export const deletePost = asyncHandler(async (req, res, next) => {
  const { postId } = req.params;

  const post = await postModel.findById(postId);

  if (!post) {
    return next(new AppError("Post not found", 404));
  }

  if (post.user.toString() !== req.user.id) {
    return next(new AppError("You are not allowed to delete this post", 403));
  }
  for (const imageUrl of post.images) {
    try {
      const fileId = imageUrl.split("/").pop().split(".")[0];
      await imagekit.files.deleteFile(fileId);
    } catch (err) {
      console.log("Image delete failed:", err.message);
    }
  }

  await post.deleteOne();

  res.status(200).json({
    status: true,
    message: "Post deleted successfully"
  });
});
export const getUserPosts = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const posts = await postModel.find({ user: userId }).lean();

  const updatedPosts = await addLikeInfoToPosts(posts, userId);

  const postsCount = posts.length;

  res.status(200).json({
    status: true,
    posts: updatedPosts,
    postsCount,
  });
});
export const getPostDetailsController = asyncHandler(async (req, res, next) => {

  const userid = req.user.id;
  const postid = req.params.postid;

  const postdetails = await postModel
    .findById(postid)
    .populate("user", "username profileImage");

  if (!postdetails) {
    return next(new AppError("Post not found", 404));
  }

  const likesCount = await likeModel.countDocuments({ post: postid });

  const isLiked = await likeModel.exists({
    post: postid,
    user: userid
  });

  res.status(200).json({
    status: true,
    message: "post details fetched successfully",
    data: {
      ...postdetails._doc,
      likesCount,
      isLiked: !!isLiked
    }
  });
});
export const toggleLikePost = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;
  const postId = req.params.postid;

  const post = await postModel.findById(postId);
  if (!post) {
    return next(new AppError("Post not found", 404));
  }

  const existingLike = await likeModel.findOne({
    user: userId,
    post: postId,
  });

  if (existingLike) {

    await likeModel.deleteOne({ _id: existingLike._id });

    await notificationModel.deleteOne({
      sender: userId,
      receiver: post.user,
      type: "like",
      postId: postId
    });

    return res.status(200).json({
      status: true,
      message: "Post unliked",
      liked: false,
    });
  } else {

    const newLike = await likeModel.create({
      user: userId,
      post: postId,
    });

    if (post.user.toString() !== userId) {
      const notification = await notificationModel.create({
        sender: userId,
        receiver: post.user,
        type: "like",
        postId: postId
      });

      io.to(post.user.toString()).emit("newNotification", notification);
    }

    return res.status(201).json({
      status: true,
      message: "Post liked",
      liked: true,
      data: newLike,
    });
  }
});
export const getFeed = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const currentUser = await authModel.findById(userId)
        .select("savedPosts savedReels");

    // Get accepted following users
    const following = await followModel.find({
        follower: userId,
        status: "accepted"
    }).select("followee");

    const followingIds = following.map(f => f.followee);

    // Include current user
    const userIds = [...followingIds, userId];

    // Fetch posts and reels together
    const [allPosts, allReels] = await Promise.all([
        postModel.find({ user: { $in: userIds } })
            .populate("user")
            .lean(),

        ReelModel.find({ user: { $in: userIds } })
            .populate("user", "username profileImage")
            .lean()
    ]);

    // Add post like and save information
    const posts = await addLikeInfoToPosts(allPosts, userId);

    const postsWithSaved = posts.map(post => ({
        ...post,
        type: "post",
        isSaved: currentUser.savedPosts.some(
            id => id.toString() === post._id.toString()
        )
    }));

    // Add reel like and save information
    const savedReelIds = currentUser.savedReels.map(id => id.toString());
    const userIdString = userId.toString();

    const reelsWithInfo = allReels.map(reel => ({
        ...reel,
        type: "reel",
        saved: savedReelIds.includes(reel._id.toString()),
        liked: reel.likes.some(
            id => id.toString() === userIdString
        ),
        likesCount: reel.likes.length
    }));

    // Combine and sort newest first
    const combinedFeed = [...postsWithSaved, ...reelsWithInfo]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
        success: true,
        data: combinedFeed
    });
});
export const toggleSavePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const user = await authModel.findById(req.user.id);

  const alreadySaved =
    user.savedPosts.includes(postId);

  if (alreadySaved) {
    user.savedPosts.pull(postId);
  } else {
    user.savedPosts.push(postId);
  }

  await user.save();

  res.status(200).json({
    success: true,
    saved: !alreadySaved
  });
});
export const getExploreFeed = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const following = await followModel.find({
    follower: userId,
    status: "accepted"
  }).select("followee");

  const followingIds = following.map(f => f.followee.toString());

  const excludeIds = [...followingIds, userId];

  const explorePosts = await postModel.aggregate([
    {
      $match: {
        user: { $nin: excludeIds.map(id => new mongoose.Types.ObjectId(id)) }
      }
    },
    { $sample: { size: 30 } }
  ]);

  const populatedPosts = await postModel.populate(explorePosts, {
    path: "user",
    select: "username profileImage"
  });

  const posts = await addLikeInfoToPosts(populatedPosts, userId);

  res.status(200).json({
    status: true,
    data: posts,

  });
});
export const getSuggestedUsers = asyncHandler(async (req, res) => {
    // jinko pehle se follow kiya hai
    const followingIds = await followModel
        .find({ follower: req.user.id })
        .distinct("following");

    const users = await authModel
        .find({ _id: { $nin: [...followingIds, req.user.id] } })
        .select("username profileImage")
        .limit(5)
        .lean();

    res.status(200).json({ success: true, users });
});
