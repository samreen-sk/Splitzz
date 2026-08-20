const express = require("express");

const { createRoom, getMyRooms, getRoom, endRoom } = require("../controllers/roomController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

router.post("/", userMiddleware, createRoom);

router.get("/", userMiddleware, getMyRooms);

router.get("/:roomId", userMiddleware, getRoom);

router.patch("/:roomId/end", userMiddleware, endRoom);


module.exports = router;