import { Idea } from "../models/idea.model.js";

const populateIdea = (query) =>
  query
    .populate("author", "name alias profilePhoto")
    .populate("likes", "_id alias");

const populateIdeasList = (query) => populateIdea(query).sort({ createdAt: -1 });

export const getIdeas = async (req, res) => {
  try {
    const ideas = await populateIdeasList(Idea.find({ }));

    res.status(200).json({ success: true, ideas });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyIdeas = async (req, res) => {
  try {
    const userId = req.user._id;
    const ideas = await populateIdeasList(Idea.find({ author: userId }));

    res.status(200).json({ success: true, ideas });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getExploreIdeas = async (req, res) => {
  try {
    const userId = req.user._id;
    const ideas = await populateIdeasList(Idea.find({ author: { $ne: userId } }));

    res.status(200).json({ success: true, ideas });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createIdea = async (req, res) => {
  const userId = req.user._id;
  const { title, content } = req.body;

  try {
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Le titre et le contenu sont obligatoires"
      });
    }

    const idea = await Idea.create({
      title,
      content,
      author: userId
    });

    const populatedIdea = await populateIdea(Idea.findById(idea._id));

    res.status(201).json({
      success: true,
      message: "Idée créée avec succès",
      idea: populatedIdea
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateIdea = async (req, res) => {
  const userId = req.user._id;
  const ideaId = req.params.id;
  const { title, content } = req.body;

  try {
    const idea = await Idea.findById(ideaId);

    if (!idea) {
      return res.status(404).json({ success: false, message: "Idée non trouvée" });
    }

    if (idea.author.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: "Action non autorisée" });
    }

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Le titre et le contenu sont obligatoires"
      });
    }

    idea.title = title;
    idea.content = content;

    await idea.save();

    const populatedIdea = await populateIdea(Idea.findById(ideaId));

    res.status(200).json({
      success: true,
      message: "Idée mise à jour avec succès",
      idea: populatedIdea
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteIdea = async (req, res) => {
  const userId = req.user._id;
  const ideaId = req.params.id;

  try {
    const idea = await Idea.findById(ideaId);

    if (!idea) {
      return res.status(404).json({ success: false, message: "Idée non trouvée" });
    }

    if (idea.author.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: "Action non autorisée" });
    }

    await idea.deleteOne();

    res.status(200).json({ success: true, message: "Idée supprimée avec succès" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleLikeIdea = async (req, res) => {
  const userId = req.user._id;
  const ideaId = req.params.id;

  try {
    const idea = await Idea.findById(ideaId);

    if (!idea) {
      return res.status(404).json({ success: false, message: "Idée non trouvée" });
    }

    const alreadyLiked = idea.likes.some((likeUserId) => likeUserId.toString() === userId.toString());

    if (alreadyLiked) {
      idea.likes = idea.likes.filter((likeUserId) => likeUserId.toString() !== userId.toString());
    } else {
      idea.likes.push(userId);
    }

    await idea.save();

    const populatedIdea = await populateIdea(Idea.findById(ideaId));

    res.status(200).json({
      success: true,
      liked: !alreadyLiked,
      idea: populatedIdea
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
