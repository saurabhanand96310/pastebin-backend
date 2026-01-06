import express from "express";
import Paste from "../models/Paste.js";

const router = express.Router();

/**
 * CREATE PASTE
 */
router.post("/", async (req, res) => {
  const { content, expiresInSeconds, maxViews } = req.body;

  if (!content) {
    return res.status(400).json({ error: "Content is required" });
  }

  let expiresAt = null;
  if (expiresInSeconds) {
    expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
  }

  const paste = await Paste.create({
    content,
    expiresAt,
    maxViews
  });

  res.status(201).json({
    id: paste._id,
    url: `${process.env.FRONTEND_URL}/paste/${paste._id}`
  });
});

/**
 * GET PASTE
 */
router.get("/:id", async (req, res) => {
  const paste = await Paste.findById(req.params.id);

  if (!paste) {
    return res.status(404).json({ error: "Paste not found" });
  }

  // Time expiry
  if (paste.expiresAt && new Date() > paste.expiresAt) {
    return res.status(410).json({ error: "Paste expired" });
  }

  // View expiry
  if (paste.maxViews && paste.viewCount >= paste.maxViews) {
    return res.status(410).json({ error: "Paste expired" });
  }

  paste.viewCount += 1;
  await paste.save();

  res.json({ content: paste.content });
});

export default router;
