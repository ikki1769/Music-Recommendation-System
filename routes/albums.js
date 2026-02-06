const express = require("express");
const { authRequired, requireRole } = require("../middleware/auth");
const { nextId } = require("../utils/counters");
const router = express.Router();

router.get("/", async (req, res) => {
  const { artistId } = req.query;
  const filter = artistId ? { artistId: Number(artistId) } : {};
  const data = await req.db.collection("albums").find(filter).limit(200).toArray();
  res.json(data);
});

router.get("/:albumId", async (req, res) => {
  const albumId = Number(req.params.albumId);
  const doc = await req.db.collection("albums").findOne({ albumId });
  if (!doc) return res.status(404).json({ message: "Not found" });
  res.json(doc);
});

router.post("/", authRequired, requireRole("admin"), async (req, res) => {
  const { title, releaseYear, artistId } = req.body;
  if (!title || artistId === undefined) return res.status(400).json({ message: "title, artistId required" });

  const albumId = await nextId(req.db, "albums");
  await req.db.collection("albums").insertOne({
    albumId,
    title,
    releaseYear: releaseYear !== undefined && releaseYear !== "" ? Number(releaseYear) : null,
    artistId: Number(artistId)
  });

  res.status(201).json({ albumId });
});

router.put("/:albumId", authRequired, requireRole("admin"), async (req, res) => {
  const albumId = Number(req.params.albumId);
  const { title, releaseYear, artistId } = req.body;

  const set = {};
  if (title !== undefined) set.title = title;
  if (releaseYear !== undefined) set.releaseYear = releaseYear === "" ? null : Number(releaseYear);
  if (artistId !== undefined) set.artistId = Number(artistId);

  const r = await req.db.collection("albums").updateOne({ albumId }, { $set: set });
  res.json({ matched: r.matchedCount, modified: r.modifiedCount });
});

router.delete("/:albumId", authRequired, requireRole("admin"), async (req, res) => {
  const albumId = Number(req.params.albumId);
  const r = await req.db.collection("albums").deleteOne({ albumId });
  res.json({ deleted: r.deletedCount });
});

module.exports = router;
