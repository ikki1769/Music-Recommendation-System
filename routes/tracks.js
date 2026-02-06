const express = require("express");
const { authRequired, requireRole } = require("../middleware/auth");
const { nextId } = require("../utils/counters");
const router = express.Router();

router.get("/", async (req, res) => {
  const { q, genre, albumId } = req.query;
  const filter = {};
  if (q) filter.title = { $regex: q, $options: "i" };
  if (genre) filter.genres = genre;
  if (albumId) filter.albumId = Number(albumId);

  const data = await req.db.collection("tracks").find(filter).limit(200).toArray();
  res.json(data);
});

router.post("/", authRequired, requireRole("admin"), async (req, res) => {
  try {
    const { title, duration, genres, albumId } = req.body;
    if (!title || !duration) return res.status(400).json({ message: "title, duration required" });

    const trackId = await nextId(req.db, "tracks");
    if (!Number.isInteger(trackId)) {
      return res.status(500).json({ message: "Failed to generate trackId" });
    }

    const genresArr = Array.isArray(genres)
      ? genres
      : String(genres || "").split(",").map(s => s.trim()).filter(Boolean);

    await req.db.collection("tracks").insertOne({
      trackId,
      title,
      duration,
      genres: genresArr,
      albumId: albumId ? Number(albumId) : null
    });

    res.status(201).json({ trackId, message: "Track created successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Create track failed" });
  }
});

router.patch("/:trackId/add-genre", authRequired, requireRole("admin"), async (req, res) => {
  const trackId = Number(req.params.trackId);
  const { genre } = req.body;
  if (!genre) return res.status(400).json({ message: "genre required" });

  const r = await req.db.collection("tracks").updateOne(
    { trackId },
    { $addToSet: { genres: String(genre) } }
  );

  res.json({ matched: r.matchedCount, modified: r.modifiedCount, message: "Genre added successfully" });
});

router.delete("/:trackId", authRequired, requireRole("admin"), async (req, res) => {
  const trackId = Number(req.params.trackId);
  const r = await req.db.collection("tracks").deleteOne({ trackId });
  res.json({ deleted: r.deletedCount, message: "Track deleted successfully" });
});

module.exports = router;
