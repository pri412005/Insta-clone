import redis from "../config/cache.js";
import AppError from "../utils/AppError.js";
export async function otpRateLimiter(req, res, next) {
    try {
        const IP = req.ip;
        const { email } = req.body;
        const normalizedEmail = email.trim().toLowerCase();
        const hourlyKey = `insta:otp_hourly:${normalizedEmail}`;
        const perIPKey = `insta:otp_ip_hourly:${IP}`

        // Per-email hourly limit
        const hourlyScript = `
            local count = redis.call("INCR", KEYS[1])
    
            if count == 1 then
                redis.call("EXPIRE", KEYS[1], 3600)
            end
    
            return count
        `;
        const ipRequestCount = await redis.eval(
            hourlyScript,
            1,
            perIPKey
        );
        if (ipRequestCount > 20) {
            throw new AppError(
                "Too many OTP requests from this IP. Please try again later.",
                429
            );
        }
        const requestCount = await redis.eval(
            hourlyScript,
            1,
            hourlyKey
        );

        if (requestCount > 5) {
            throw new AppError(
                "OTP request limit reached. Please try again later.",
                429
            );
        }

        next();
    } catch (error) {
        next(error);
    }
}