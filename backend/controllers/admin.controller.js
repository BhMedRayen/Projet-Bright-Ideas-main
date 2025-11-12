import { User } from "../models/user.model.js";
import { Idea } from "../models/idea.model.js";

// Obtenir  tous les utilisateurs
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password -resetPasswordToken -resetPasswordExpiresAt -verificationToken -verificationTokenExpiresAt");
    res.status(200).json({
      success: true,
      users,
      count: users.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des utilisateurs: " + error.message
    });
  }
};

// Obtenir un utilisateur par ID
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -resetPasswordToken -resetPasswordExpiresAt -verificationToken -verificationTokenExpiresAt");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé"
      });
    }
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'utilisateur: " + error.message
    });
  }
};

// Modifier un utilisateur
export const updateUser = async (req, res) => {
  try {
    const { name, alias, email, dateOfBirth, address, role } = req.body;
    const userId = req.params.id;

    // Vérifier si l'utilisateur existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé"
      });
    }

    // Vérifier si l'email existe déjà (pour un autre utilisateur)
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: userId } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "Cet email est déjà utilisé"
        });
      }
    }

    // Vérifier si l'alias existe déjà (pour un autre utilisateur)
    if (alias && alias !== user.alias) {
      const aliasExists = await User.findOne({ alias, _id: { $ne: userId } });
      if (aliasExists) {
        return res.status(400).json({
          success: false,
          message: "Cet alias est déjà utilisé"
        });
      }
    }

    // Préparer les données à mettre à jour
    const updateData = {};
    if (name) updateData.name = name;
    if (alias) updateData.alias = alias;
    if (email) updateData.email = email;
    if (dateOfBirth) updateData.dateOfBirth = dateOfBirth;
    if (address) updateData.address = address;
    if (role && (role === 'user' || role === 'admin')) updateData.role = role;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select("-password -resetPasswordToken -resetPasswordExpiresAt -verificationToken -verificationTokenExpiresAt");

    res.status(200).json({
      success: true,
      message: "Utilisateur mis à jour avec succès",
      user: updatedUser
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la mise à jour: " + error.message
    });
  }
};

// Supprimer un utilisateur
export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Ne pas permettre de supprimer l'admin connecté
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Vous ne pouvez pas supprimer votre propre compte"
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé"
      });
    }

    // Supprimer toutes les idées de l'utilisateur
    await Idea.deleteMany({ author: userId });

    // Supprimer l'utilisateur
    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: "Utilisateur supprimé avec succès"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression: " + error.message
    });
  }
};

// Obtenir toutes les idées
export const getAllIdeas = async (req, res) => {
  try {
    const ideas = await Idea.find({})
      .populate('author', 'name alias email profilePhoto')
      .populate('likes', 'name alias')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      ideas,
      count: ideas.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des idées: " + error.message
    });
  }
};

// Obtenir une idée par ID
export const getIdeaById = async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id)
      .populate('author', 'name alias email profilePhoto')
      .populate('likes', 'name alias email');

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Idée non trouvée"
      });
    }

    res.status(200).json({
      success: true,
      idea
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'idée: " + error.message
    });
  }
};

// Supprimer une idée
export const deleteIdea = async (req, res) => {
  try {
    const ideaId = req.params.id;

    const idea = await Idea.findById(ideaId);
    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Idée non trouvée"
      });
    }

    await Idea.findByIdAndDelete(ideaId);

    res.status(200).json({
      success: true,
      message: "Idée supprimée avec succès"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression: " + error.message
    });
  }
};

// Obtenir les statistiques
export const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalIdeas = await Idea.countDocuments({});
    const totalLikes = await Idea.aggregate([
      { $project: { likesCount: { $size: "$likes" } } },
      { $group: { _id: null, total: { $sum: "$likesCount" } } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalIdeas,
        totalLikes: totalLikes[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des statistiques: " + error.message
    });
  }
};

