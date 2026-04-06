const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("API Running...");
});

// Connect DB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const PORT = process.env.PORT || 5000;
const authRoutes = require("./routes/authRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const recordRoutes = require("./routes/recordRoutes");

app.use("/api/records", recordRoutes);
app.get("/api/test", authMiddleware, (req, res) => {
  res.json({ msg: "Protected route accessed", user: req.user });
});
app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});