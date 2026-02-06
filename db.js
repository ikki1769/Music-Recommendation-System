const { MongoClient } = require("mongodb");
require("dotenv").config();

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.DB_NAME || "music";

let client;
let db;

async function getDB() {
  if (db) return db;

  client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db(DB_NAME);

  //  indexes & optimization 
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("tracks").createIndex({ title: 1, genres: 1 });      // compound
  await db.collection("albums").createIndex({ artistId: 1, releaseYear: -1 }); // compound
  await db.collection("playlists").createIndex({ userId: 1, createdAt: -1 });  // compound
  await db.collection("reviews").createIndex({ trackId: 1, rating: -1 });      // compound

  console.log("✅ MongoDB connected:", DB_NAME);
  return db;
}

module.exports = { getDB };
