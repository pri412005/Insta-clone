
import axios from "axios";

const reelApi = axios.create({
    baseURL: "http://192.168.1.110:3000/api/reel",
    withCredentials: true
});

// Create Reel
export async function createReel(formData) {
    const res = await reelApi.post("/create", formData);
    return res.data;
}

// Get All Reels
export async function getReels() {
    const res = await reelApi.get("/");
    return res.data;
}

// Like / Unlike Reel
export async function toggleReelLike(reelId) {
    const res = await reelApi.post(`/${reelId}/like`);
    return res.data;
}

// Add Comment
export async function addReelComment(reelId, text) {
    const res = await reelApi.post(`/${reelId}/comment`, { text });
    return res.data;
}

// Get Reel Comments
export async function getReelComments(reelId) {
    const res = await reelApi.get(`/${reelId}/comments`);
    return res.data;
}

// Delete Reel
export async function deleteReel(reelId) {
    const res = await reelApi.delete(`/${reelId}`);
    return res.data;
}

// Save / Unsave Reel
export async function toggleSaveReel(reelId) {
    const res = await reelApi.post(`/${reelId}/save`);
    return res.data;
}

// Get Saved Reels
export async function getSavedReels() {
    const res = await reelApi.get("/saved");
    return res.data;
}

// Get User Reels
export async function getUserReels(userId) {
    const res = await reelApi.get(`/user/${userId}`);
    return res.data;
}
