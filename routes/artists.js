const express = require("express");
const { authRequired, requireRole } = require("../middleware/auth");
const { nextId } = require("../utils/counters");
const router = express.Router();

router.get("/", async (req, res) => {
  const data = await req.db.collection("artists").find({}).limit(200).toArray();
  res.json(data);
});

router.post("/", authRequired, requireRole("admin"), async (req, res) => {
  try {
    const { name, country = "" } = req.body;
    if (!name) return res.status(400).json({ message: "name required" });

    const artistId = await nextId(req.db, "artists");
    if (!Number.isInteger(artistId)) {
      return res.status(500).json({ message: "Failed to generate artistId" });
    }

    await req.db.collection("artists").insertOne({ artistId, name, country });
    res.status(201).json({ artistId, message: "Artist created successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Create artist failed" });
  }
});

router.put("/:artistId", authRequired, requireRole("admin"), async (req, res) => {
  const artistId = Number(req.params.artistId);
  const { name, country } = req.body;

  const r = await req.db.collection("artists").updateOne(
    { artistId },
    { $set: { ...(name !== undefined ? { name } : {}), ...(country !== undefined ? { country } : {}) } }
  );

  res.json({ matched: r.matchedCount, modified: r.modifiedCount, message: "Artist updated successfully" });
});

router.delete("/:artistId", authRequired, requireRole("admin"), async (req, res) => {
  const artistId = Number(req.params.artistId);
  const r = await req.db.collection("artists").deleteOne({ artistId });
  res.json({ deleted: r.deletedCount, message: "Artist deleted successfully" });
});

module.exports = router;
