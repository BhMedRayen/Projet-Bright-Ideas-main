import dotenv from "dotenv";
import bcryptjs from "bcryptjs";

import { connectDB } from "../db/connectDB.js";
import { User } from "../models/user.model.js";

const ADMIN_EMAIL = "admin2@gmail.com";
const ADMIN_PASSWORD = "admin12345";

const run = async () => {
  try {
    dotenv.config({ path: "../.env" });
    await connectDB();

    const hashedPassword = await bcryptjs.hash(ADMIN_PASSWORD, 10);

    const existingUser = await User.findOne({ email: ADMIN_EMAIL });

    if (existingUser) {
      existingUser.password = hashedPassword;
      existingUser.role = "admin";
      existingUser.name = existingUser.name || "Admin";
      existingUser.alias = existingUser.alias || "admin2";
      existingUser.address = existingUser.address || "Adresse admin";
      existingUser.dateOfBirth = existingUser.dateOfBirth || new Date("1990-01-01");
      await existingUser.save();
      console.log("✅ Utilisateur admin mis à jour avec succès :", ADMIN_EMAIL);
    } else {
      const adminUser = new User({
        name: "Admin",
        alias: "admin2",
        email: ADMIN_EMAIL,
        password: hashedPassword,
        dateOfBirth: new Date("1990-01-01"),
        address: "Adresse admin",
        role: "admin",
        isVerified: true
      });
      await adminUser.save();
      console.log("✅ Nouvel utilisateur admin créé :", ADMIN_EMAIL);
    }
  } catch (error) {
    console.error("❌ Erreur lors de la création/mise à jour de l'admin:", error);
  } finally {
    process.exit(0);
  }
};

run();
