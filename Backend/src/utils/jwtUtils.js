const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
    return jwt.sign(
        {
            userId: userId
        },
        process.env.JWT_Secret_Key,
        {
            expiresIn: "7d"
        }
    );
};

const verifyToken = (token) => {
    return jwt.verify(
        token,
        process.env.JWT_Secret_Key
    );
};

module.exports = {
    generateToken,
    verifyToken
};