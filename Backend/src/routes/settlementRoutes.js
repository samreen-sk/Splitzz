const express = require("express");

const {generateSettlements,getRoomSettlements,markAsPaid,confirmPayment,rejectPayment} = require("../controllers/settlementController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

router.post("/:roomId/settlements/generate",userMiddleware,generateSettlements);
router.get("/:roomId/settlements",userMiddleware,getRoomSettlements);
router.patch("/settlements/:settlementId/paid",userMiddleware,markAsPaid);
router.patch("/settlements/:settlementId/confirm",userMiddleware,confirmPayment);
router.patch("/settlements/:settlementId/reject",userMiddleware,rejectPayment);

module.exports = router;