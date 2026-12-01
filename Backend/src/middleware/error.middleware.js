
const errorHandler = (err, req, res, next) => {

    const isDuplicateKey = err.code === 11000;

    const field = Object.keys(
        err.keyPattern || err.keyValue || {}
    )[0];

    const statusCode = isDuplicateKey
        ? 409
        : err.statusCode || 500;

    const isOperational = err.isOperational === true;

    let message;

    if (isDuplicateKey) {
        if (field === "email") {
            message = "Email already exists";
        } else if (field === "username") {
            message = "Username already exists";
        } else {
            message = "This value already exists";
        }
    } else {
        message = isOperational
            ? err.message
            : "Something went wrong. Please try again later.";
    }

    if (!isOperational && !isDuplicateKey) {
        console.error("Internal Server Error:", err);
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

export default errorHandler;
