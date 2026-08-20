const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userRoutes");
const roomRoutes = require("./routes/roomRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.json({
        message: "Splitzy API is running"
    });
});

app.use("/api/v1/users", userRoutes);
app.use("/api/v1/rooms", roomRoutes);

module.exports = app;