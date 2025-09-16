const express = require("express");
const Note = require("../models/Note");
const { auth } = require("../middleware/auth");

const router = express.Router();

// All routes require auth and filter by tenantId

router.use(auth);

router.get("/", async (req, res) => {
  const notes = await Note.find({ tenantId: req.user.tenantId._id });
  res.json(notes);
});

router.post("/", async (req, res) => {
  const { title, content } = req.body;
  // Check limit for free plan
  if (req.user.tenantId.plan === "free") {
    const count = await Note.countDocuments({ tenantId: req.user.tenantId._id });
    if (count >= 3)
      return res.status(400).json({ error: "Free plan limit reached. Upgrade to Pro." });
  }
  const note = new Note({ title, content, tenantId: req.user.tenantId._id, userId: req.user._id });
  await note.save();
  res.status(201).json(note);
});

router.get("/:id", async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, tenantId: req.user.tenantId._id });
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

router.put("/:id", async (req, res) => {
  const { title, content } = req.body;
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.user.tenantId._id },
    { title, content },
    { new: true }
  );
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

router.delete("/:id", async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, tenantId: req.user.tenantId._id });
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json({ message: "Note deleted" });
});

module.exports = router;
