
import { useEffect, useState } from "react";
import {
    getReels,
    toggleReelLike,
    toggleSaveReel,
    deleteReel
} from "../service/reel.api";

const useReels = () => {
    const [reels, setReels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReels = async () => {
        try {
            const res = await getReels();
            setReels(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load reels");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReels();
    }, []);

    const likeReel = async (reelId) => {
        const res = await toggleReelLike(reelId);

        setReels(prev => prev.map(reel =>
            reel._id === reelId
                ? {
                    ...reel,
                    likes: res.liked
                        ? [...reel.likes, res.userId]
                        : reel.likes.filter(id => id !== res.userId)
                }
                : reel
        ));
    };

    const saveReel = async (reelId) => {
        return await toggleSaveReel(reelId);
    };

    const removeReel = async (reelId) => {
        await deleteReel(reelId);
        setReels(prev => prev.filter(reel => reel._id !== reelId));
    };

    return {
        reels,
        loading,
        error,
        likeReel,
        saveReel,
        removeReel,
        fetchReels
    };
};

export default useReels;
