require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Tenant = require("./models/Tenant");
const User = require("./models/User");

mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/notesapp", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log("Seeding database...");

    // Create tenants
    const acme = await Tenant.findOneAndUpdate(
      { slug: "acme" },
      { name: "Acme Corp", plan: "free" },
      { upsert: true, new: true }
    );
    const globex = await Tenant.findOneAndUpdate(
      { slug: "globex" },
      { name: "Globex Inc", plan: "free" },
      { upsert: true, new: true }
    );

    // Hash password
    const hashedPassword = await bcrypt.hash("password", 10);

    // Create users
    const users = [
      { email: "admin@acme.test", role: "admin", tenantId: acme._id },
      { email: "user@acme.test", role: "member", tenantId: acme._id },
      { email: "admin@globex.test", role: "admin", tenantId: globex._id },
      { email: "user@globex.test", role: "member", tenantId: globex._id },
    ];

    for (const userData of users) {
      await User.findOneAndUpdate(
        { email: userData.email },
        { ...userData, password: hashedPassword },
        { upsert: true }
      );
    }

    console.log("Seeding complete");
    process.exit();
  })
  .catch((err) => {
    console.error("Seeding error:", err);
    process.exit(1);
  });
