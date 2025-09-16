const express = require("express");
const Tenant = require("../models/Tenant");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.post("/:slug/upgrade", auth, requireRole("admin"), async (req, res) => {
  const tenant = await Tenant.findOne({ slug: req.params.slug });
  if (!tenant) return res.status(404).json({ error: "Tenant not found" });
  if (req.user.tenantId._id.toString() !== tenant._id.toString())
    return res.status(403).json({ error: "Forbidden" });
  tenant.plan = "pro";
  await tenant.save();
  res.json({ message: "Upgraded to Pro" });
});

module.exports = router;
