const express = require("express");
const router = express.Router();

//  Multi-stage aggregation: Top genres by avg rating (tracks + reviews)
router.get("/top-genres", async (req, res) => {
  const pipeline = [
    {
      $lookup: {
        from: "reviews",
        localField: "trackId",
        foreignField: "trackId",
        as: "reviews"
      }
    },
    { $unwind: { path: "$genres", preserveNullAndEmptyArrays: false } },
    {
      $addFields: {
        avgTrackRating: { $avg: "$reviews.rating" }
      }
    },
    {
      $group: {
        _id: "$genres",
        tracks: { $sum: 1 },
        avgRating: { $avg: "$avgTrackRating" }
      }
    },
    { $sort: { tracks: -1, avgRating: -1 } },
    { $limit: 10 }
  ];

  const data = await req.db.collection("tracks").aggregate(pipeline).toArray();
  res.json(data);
});

//  Another aggregation: Top tracks by avg rating
router.get("/top-tracks", async (req, res) => {
  const pipeline = [
    {
      $lookup: {
        from: "reviews",
        localField: "trackId",
        foreignField: "trackId",
        as: "reviews"
      }
    },
    { $addFields: { avgRating: { $avg: "$reviews.rating" }, reviewsCount: { $size: "$reviews" } } },
    { $match: { reviewsCount: { $gt: 0 } } },
    { $sort: { avgRating: -1, reviewsCount: -1 } },
    { $project: { _id: 0, trackId: 1, title: 1, avgRating: 1, reviewsCount: 1 } },
    { $limit: 10 }
  ];

  const data = await req.db.collection("tracks").aggregate(pipeline).toArray();
  res.json(data);
});

module.exports = router;
