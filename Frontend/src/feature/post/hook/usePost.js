import { createPost, getPostDetails, getFeed, getUserPosts, deletePostApi, toggleLikePost, toggleSavePostApi } from "../services/post.api"
import { useContext } from "react"
import { PostContext } from "../context/post.context"
import { useState } from "react"
import toast from "react-hot-toast";

export const usePost = () => {

    const {
        feedLoading,
        setFeedLoading,
        userPostsLoading,
        setUserPostsLoading,
        post,
        setPost,
        feed,
        setFeed,
        exploreFeed,
        setCreatePostLoading,
        deletePostLoading,
        setDeletePostLoading,
        feedError,
        setFeedError
    } = useContext(PostContext);

    const [postsCount, setPostsCount] = useState(0);

    const handleGetFeed = async () => {
        try {
            setFeedLoading(true);
            setFeedError(false);

            const data = await getFeed();
            setFeed(data.data || []);

        } catch (error) {
            console.error("Feed Error:", error);
            setFeedError(true);
        } finally {
            setFeedLoading(false);
        }
    };
    const handleCreatePost = async (formData) => {
        try {
            setCreatePostLoading(true);

            const data = await createPost(formData);

            setFeed((prev) => [
                {
                    ...data.data,
                    isLiked: false,
                    likesCount: 0
                },
                ...(prev || [])
            ]);

            return data;

        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setCreatePostLoading(false);
        }
    };
    const handleDeletePost = async (postId) => {
        try {
            setDeletePostLoading(true);

            const data = await deletePostApi(postId);

            setFeed((prev) =>
                prev?.filter((post) => post._id !== postId)
            );

            return data;

        } catch (error) {
            console.error(error);
            throw error;

        } finally {
            setDeletePostLoading(false);
        }
    };
    const handleGetUserPosts = async () => {
        try {
            setUserPostsLoading(true);
            const data = await getUserPosts();
            setPost(data.posts || []);
            setPostsCount(data.postsCount || 0);
        } catch (error) {
            console.error(error);
        } finally {
            setUserPostsLoading(false);
        }
    };
    const handleToggleLike = async (postId, isLiked) => {
        try {
            const res = await toggleLikePost(postId);

            setFeed((prev) =>
                prev.map((p) =>
                    p._id === postId
                        ? {
                            ...p,
                            isLiked: res.liked,
                            likesCount: res.liked
                                ? p.likesCount + 1
                                : p.likesCount - 1,
                        }
                        : p
                )
            );
        } catch (err) {
            console.log(err);
        }
    };
    const handleGetPostDetails = async (postid) => {
        try {
            const data = await getPostDetails(postid);
            return data;
        } catch (error) {
            console.error("Post Details Error:", error);
            throw error;
        }
    };
    const handleToggleSave = async (postId) => {
        try {
            const res = await toggleSavePostApi(postId);

            setFeed((prev) =>
                prev.map((p) =>
                    p._id === postId
                        ? {
                            ...p,
                            isSaved: res.saved
                        }
                        : p
                )
            );

            if (res.saved) {
                toast.success("Post saved");
            } else {
                toast.success("Post removed from saved");
            }

        } catch (err) {
            toast.error("Failed to save post");
            console.log(err);
        }
    };


    return {
        feedLoading,
        userPostsLoading,
        feed,
        setFeed,
        post,
        postsCount,
        exploreFeed,
        deletePostLoading,
        handleGetFeed,
        handleCreatePost,
        handleGetUserPosts,
        handleToggleLike,
        handleGetPostDetails,
        handleDeletePost,
        handleToggleSave,
        feedError
    }
}
