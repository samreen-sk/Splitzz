const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userRoutes");
const roomRoutes = require("./routes/roomRoutes");
const roomMemberRoutes = require("./routes/roomMemberRoutes");
const balanceRoutes = require("./routes/balanceRoutes");
const settlementRoutes = require("./routes/settlementRoutes");
const emailOAuthRoutes = require("./routes/emailOAuthRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");
const expenseRoutes = require("./routes/expenseRoutes");

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.json({
        message: "Splitzz API is running"
    });
});


app.use("/api/v1/email", emailOAuthRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/rooms",roomMemberRoutes);
app.use("/api/v1/rooms", roomRoutes);
app.use("/api/v1/rooms",expenseRoutes);
app.use("/api/v1/rooms",balanceRoutes);
app.use("/api/v1/rooms",settlementRoutes);

app.use(errorMiddleware);

module.exports = app;