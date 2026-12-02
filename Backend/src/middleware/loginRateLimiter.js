import redis from "../config/cache.js";
import AppError from "../utils/AppError.js";

export const WINDOW_SECONDS = 900;
const MAX_REQUESTS = 20;

export const loginRateLimiter = async (req, res, next) => {
    try {
        const ipKey = `login:ip:${req.ip}`;

        const count = await redis.incr(ipKey);

        if (count === 1) {
            await redis.expire(ipKey, WINDOW_SECONDS);
        }
        if (count > MAX_REQUESTS) {
            const remainingTime = await redis.ttl(ipKey);

            return next(new AppError(
                `Too many login requests. Try again after ${remainingTime} seconds.`,
                429
            ));
        }
        const { email } = req.body;

        if (email) {
            const emailKey = `login:email:${email.trim().toLowerCase()}`;

            const attempts = Number(await redis.get(emailKey) || 0);

            if (attempts >= 5) {
                const remainingTime = await redis.ttl(emailKey);

                return next(new AppError(
                    `Too many failed login attempts. Try again after ${remainingTime} seconds.`,
                    429
                ));
            }
        }
        next();

    } catch (error) {
        next(error);
    }
};