const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userRoutes");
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

module.exports = app;