const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true }, // acme, globex
  name: { type: String, required: true },
  plan: { type: String, enum: ["free", "pro"], default: "free" },
});

module.exports = mongoose.model("Tenant", tenantSchema);
