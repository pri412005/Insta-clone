
import mongoose from "mongoose";

const storySchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    imageUrl: {
        type: String,
        required: true
    },

    imageFileId: {
        type: String,
        required: true
    },

    viewers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    textOverlays: [
        {
            text: { type: String, required: true },
            x: { type: Number, default: 50 },
            y: { type: Number, default: 50 },
            color: { type: String, default: "#ffffff" },
            size: { type: Number, default: 24 }
        }
    ],
    emojiOverlays: [
        {
            emoji: { type: String, required: true },
            x: { type: Number, default: 50 },
            y: { type: Number, default: 50 },
            size: { type: Number, default: 42 }
        }
    ],
    expiresAt: {
        type: Date,
        required: true,
        default: () => new Date(Date.now() + 24 * 60 * 60 * 1000)
    }

}, { timestamps: true });

storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const storyModel = mongoose.model("Story", storySchema);

export default storyModel;
