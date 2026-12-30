import axios from "axios";

const storyApi = axios.create({
    baseURL: "http://192.168.1.110:3000/api/story",
    withCredentials: true
});

export async function createStory(formData) {
    const res = await storyApi.post("/create", formData);
    return res.data;
}

export async function getMyStories() {
    const res = await storyApi.get("/");
    return res.data;
}

export async function getStoryFeed() {
    const res = await storyApi.get("/feed");
    return res.data;
}