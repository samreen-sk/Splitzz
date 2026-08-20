const express = require("express");

const {registerUser,loginUser,getCurrentUser} = require("../controllers/userController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get("/me", userMiddleware, getCurrentUser);


module.exports = router;