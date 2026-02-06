const express = require("express");
const { authRequired } = require("../middleware/auth");
const { nextId } = require("../utils/counters");
const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  const data = await req.db.collection("playlists")
    .find({ userId: req.user.userId })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
  res.json(data);
});

router.post("/", authRequired, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: "name required" });

  const playlistId = await nextId(req.db, "playlists");
  await req.db.collection("playlists").insertOne({
    playlistId,
    name,
    createdAt: new Date(),
    userId: req.user.userId,
    trackIds: []
  });

  res.status(201).json({ playlistId });
});

router.put("/:playlistId", authRequired, async (req, res) => {
  const playlistId = Number(req.params.playlistId);
  const { name } = req.body;

  const r = await req.db.collection("playlists").updateOne(
    { playlistId, userId: req.user.userId },
    { $set: { name } }
  );

  res.json({ matched: r.matchedCount, modified: r.modifiedCount });
});

router.delete("/:playlistId", authRequired, async (req, res) => {
  const playlistId = Number(req.params.playlistId);
  const r = await req.db.collection("playlists").deleteOne(
    { playlistId, userId: req.user.userId }
  );
  res.json({ deleted: r.deletedCount });
});

//  Advanced update: $push
router.put("/:playlistId/add-track", authRequired, async (req, res) => {
  const playlistId = Number(req.params.playlistId);
  const { trackId } = req.body;
  if (!trackId) return res.status(400).json({ message: "trackId required" });

  const r = await req.db.collection("playlists").updateOne(
    { playlistId, userId: req.user.userId },
    { $push: { trackIds: Number(trackId) } }
  );

  res.json({ matched: r.matchedCount, modified: r.modifiedCount });
});

// Advanced delete: $pull
router.put("/:playlistId/remove-track", authRequired, async (req, res) => {
  const playlistId = Number(req.params.playlistId);
  const { trackId } = req.body;
  if (!trackId) return res.status(400).json({ message: "trackId required" });

  const r = await req.db.collection("playlists").updateOne(
    { playlistId, userId: req.user.userId },
    { $pull: { trackIds: Number(trackId) } }
  );

  res.json({ matched: r.matchedCount, modified: r.modifiedCount });
});

module.exports = router;
