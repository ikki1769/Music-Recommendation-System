async function nextId(db, name) {
  const counters = db.collection("counters");


  await counters.updateOne(
    { _id: name },
    { $setOnInsert: { value: 0 } },
    { upsert: true }
  );

  const upd = await counters.updateOne(
    { _id: name },
    { $inc: { value: 1 } }
  );

  if (!upd.acknowledged) {
    throw new Error(`Counter '${name}' update not acknowledged`);
  }


  const doc = await counters.findOne({ _id: name });

  if (!doc || typeof doc.value !== "number") {
    throw new Error(`Failed to generate ID for ${name}`);
  }

  return doc.value;
}

module.exports = { nextId };
