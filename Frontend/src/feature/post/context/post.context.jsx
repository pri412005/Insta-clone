import { createContext, useState } from "react";

export const PostContext = createContext();

export const PostContextProvider = ({ children }) => {

    const [feedLoading, setFeedLoading] = useState(true);
    const [userPostsLoading, setUserPostsLoading] = useState(false);
    const [createPostLoading, setCreatePostLoading] = useState(false);
    const [post, setPost] = useState(null);
    const [feed, setFeed] = useState([]);
    const [exploreFeed, setExploreFeed] = useState([]);
    const [deletePostLoading, setDeletePostLoading] = useState(false);
    const [feedError, setFeedError] = useState(false);

    return (
        <PostContext.Provider value={{
            feedLoading,
            setFeedLoading,
            createPostLoading,
            setCreatePostLoading,
            userPostsLoading,
            setUserPostsLoading,
            deletePostLoading,
            setDeletePostLoading,
            post,
            setPost,
            feed,
            setFeed,
            exploreFeed,
            setExploreFeed,
            feedError,
            setFeedError
        }}>
            {children}
        </PostContext.Provider>
    );
};