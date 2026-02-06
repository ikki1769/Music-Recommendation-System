require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const { getDB } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use(async (req, res, next) => {
  try {
    req.db = await getDB();
    next();
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "DB error" });
  }
});

// API
app.use("/api/auth", require("./routes/auth"));
app.use("/api/artists", require("./routes/artists"));
app.use("/api/albums", require("./routes/albums"));
app.use("/api/tracks", require("./routes/tracks"));
app.use("/api/playlists", require("./routes/playlists"));
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/stats", require("./routes/stats"));

// Pages 
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.get("/login", (req, res) => res.sendFile(path.join(__dirname, "public", "login.html")));
app.get("/tracks", (req, res) => res.sendFile(path.join(__dirname, "public", "tracks.html")));
app.get("/playlists", (req, res) => res.sendFile(path.join(__dirname, "public", "playlists.html")));
app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));

app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
