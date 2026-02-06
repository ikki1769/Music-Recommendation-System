const express = require("express");
const { authRequired } = require("../middleware/auth");
const { nextId } = require("../utils/counters");
const router = express.Router();

// read reviews by track
router.get("/by-track/:trackId", async (req, res) => {
  const trackId = Number(req.params.trackId);
  const data = await req.db.collection("reviews").find({ trackId }).limit(200).toArray();
  res.json(data);
});

// create review (user)
router.post("/", authRequired, async (req, res) => {
  const { trackId, rating, comment = "" } = req.body;
  const r = Number(rating);
  if (!trackId || !r || r < 1 || r > 5) return res.status(400).json({ message: "trackId + rating(1..5) required" });

  const reviewId = await nextId(req.db, "reviews");
  await req.db.collection("reviews").insertOne({
    reviewId,
    trackId: Number(trackId),
    userId: req.user.userId,
    rating: r,
    comment,
    createdAt: new Date()
  });

  res.status(201).json({ reviewId });
});

//  Advanced update: $inc (upvote/downvote rating by 1)
router.patch("/:reviewId/inc-rating", authRequired, async (req, res) => {
  const reviewId = Number(req.params.reviewId);

  const r = await req.db.collection("reviews").updateOne(
    { reviewId, userId: req.user.userId },
    { $inc: { rating: 1 } } // demo operator
  );

  res.json({ matched: r.matchedCount, modified: r.modifiedCount });
});

// normal update: $set (edit comment/rating)
router.put("/:reviewId", authRequired, async (req, res) => {
  const reviewId = Number(req.params.reviewId);
  const { rating, comment } = req.body;

  const set = {};
  if (rating !== undefined) {
    const rr = Number(rating);
    if (!rr || rr < 1 || rr > 5) return res.status(400).json({ message: "rating 1..5" });
    set.rating = rr;
  }
  if (comment !== undefined) set.comment = String(comment);

  const r = await req.db.collection("reviews").updateOne(
    { reviewId, userId: req.user.userId },
    { $set: set }
  );

  res.json({ matched: r.matchedCount, modified: r.modifiedCount });
});

// delete review (only owner)
router.delete("/:reviewId", authRequired, async (req, res) => {
  const reviewId = Number(req.params.reviewId);
  const r = await req.db.collection("reviews").deleteOne({ reviewId, userId: req.user.userId });
  res.json({ deleted: r.deletedCount });
});

module.exports = router;
