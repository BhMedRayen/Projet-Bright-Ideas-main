import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";

import { connectDB } from "./db/connectDB.js";

import authRoutes from "./routes/auth.route.js";
import adminRoutes from "./routes/admin.route.js";
import ideaRoutes from "./routes/idea.route.js";

// Chargement des variables d'environnement depuis le fichier .env
dotenv.config();

//Création d'une instance de l'application Express
const app = express();

// Si le fichier .env contient une variable PORT, on l'utilise, sinon on prend 5000 par défaut
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001"
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ✅ IMPORTANT : Cookie Parser doit être AVANT les routes
app.use(cookieParser());

// Middleware pour analyser le JSON avec limite augmentée pour les photos en base64
app.use(express.json({ limit: '50mb' })); // Accepte jusqu'à 50MB
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use("/api/auth", authRoutes); // Déclaration des routes d'authentification
app.use("/api/admin", adminRoutes); // Déclaration des routes admin
app.use("/api/ideas", ideaRoutes); // Routes pour la gestion des idées

// Démarrage du serveur sur le port défini
app.listen(PORT, () => {
  connectDB(); // Connexion à la base de données MongoDB quand le serveur démarre
  console.log(`Server is running on port ${PORT}`);
});