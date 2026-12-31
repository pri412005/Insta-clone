import mongoose from "mongoose";

const reelSchema = new mongoose.Schema({
    caption: {
        type: String,
        default: ""
    },
    videoUrl: {
        type: String,
        required: true
    },
    videoFileId: {
        type: String,
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        text: {
            type: String,
            required: true,
            trim: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
}, { timestamps: true });

reelSchema.index({ user: 1, createdAt: -1 });

const ReelModel = mongoose.model("Reel", reelSchema);

export default ReelModel;