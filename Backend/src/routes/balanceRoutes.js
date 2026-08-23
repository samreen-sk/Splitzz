const express = require("express");

const {getRoomBalances} = require("../controllers/balanceController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();


router.get("/:roomId/balances",userMiddleware,getRoomBalances);


module.exports = router;