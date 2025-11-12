import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

export const verifyToken = async (req, res, next) => {
  try {
    // Essaie de récupérer le token de différentes sources
    let token = req.cookies.token;
    
    if (!token && req.headers.authorization) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "Authentification requise - Token manquant" 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Récupérer l'utilisateur complet depuis la base de données
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: "Utilisateur non trouvé" 
      });
    }

    req.user = {
      _id: user._id,
      role: user.role,
      email: user.email
    };
    
    next();
  } catch (error) {
    console.error("Erreur token:", error.message);
    return res.status(401).json({ 
      success: false, 
      message: "Token invalide ou expiré: " + error.message
    });
  }
};

// Middleware pour vérifier si l'utilisateur est admin
export const verifyAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: "Accès refusé - Administrateur requis"
    });
  }
};

export default verifyToken;