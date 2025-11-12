// src/api/api.js

// Configuration de l'URL de base de votre API backend
const AUTH_BASE_URL = 'http://localhost:5000/api/auth';
const IDEAS_BASE_URL = 'http://localhost:5000/api/ideas';

/**
 * Fonction pour l'inscription d'un nouvel utilisateur
 * @param {Object} userData - Les données de l'utilisateur
 * @param {string} userData.name - Nom complet
 * @param {string} userData.alias - Nom d'utilisateur unique
 * @param {string} userData.email - Email
 * @param {string} userData.dateOfBirth - Date de naissance
 * @param {string} userData.address - Adresse
 * @param {string} userData.password - Mot de passe
 * @param {string} userData.confirmPassword - Confirmation du mot de passe
 * @returns {Promise<Object>} Réponse du serveur avec les données utilisateur
 */
export const signupUser = async (userData) => {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Important pour les cookies JWT
      body: JSON.stringify({
        name: userData.name,
        alias: userData.alias,
        email: userData.email,
        dateOfBirth: userData.dateOfBirth,
        address: userData.address,
        password: userData.password,
        confirmPassword: userData.confirmPassword
      }),
    });

    const data = await response.json();

    // Si la réponse n'est pas OK, lancer une erreur avec le message du serveur
    if (!response.ok) {
      throw new Error(data.message || 'Erreur lors de l\'inscription');
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API signup:', error);
    throw error;
  }
};

/**
 * Fonction pour la connexion d'un utilisateur
 * @param {Object} credentials - Les identifiants de connexion
 * @param {string} credentials.email - Email de l'utilisateur
 * @param {string} credentials.password - Mot de passe
 * @returns {Promise<Object>} Réponse du serveur avec les données utilisateur
 */
export const loginUser = async (credentials) => {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Important pour les cookies JWT
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password
      }),
    });

    const data = await response.json();

    // Si la réponse n'est pas OK, lancer une erreur avec le message du serveur
    if (!response.ok) {
      throw new Error(data.message || 'Erreur lors de la connexion');
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API login:', error);
    throw error;
  }
};

/**
 * Fonction pour la déconnexion d'un utilisateur
 * Supprime le cookie JWT côté serveur
 * @returns {Promise<Object>} Réponse du serveur confirmant la déconnexion
 */
export const logoutUser = async () => {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/logout`, {
      method: 'POST',
      credentials: 'include', // Important pour envoyer le cookie
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erreur lors de la déconnexion');
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API logout:', error);
    throw error;
  }
};

export const fetchIdeas = async () => {
  try {
    const response = await fetch(`${IDEAS_BASE_URL}/`, {
      method: 'GET',
      credentials: 'include'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erreur lors du chargement des idées');
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API fetch ideas:', error);
    throw error;
  }
};

export const fetchMyIdeas = async () => {
  try {
    const response = await fetch(`${IDEAS_BASE_URL}/mine`, {
      method: 'GET',
      credentials: 'include'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erreur lors du chargement de mes idées');
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API fetch my ideas:', error);
    throw error;
  }
};

export const fetchExploreIdeas = async () => {
  try {
    const response = await fetch(`${IDEAS_BASE_URL}/explore`, {
      method: 'GET',
      credentials: 'include'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erreur lors du chargement des idées du réseau');
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API fetch explore ideas:', error);
    throw error;
  }
};

export const createIdea = async ({ title, content }) => {
  try {
    const response = await fetch(`${IDEAS_BASE_URL}/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ title, content })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erreur lors de la création de l'idée");
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API create idea:', error);
    throw error;
  }
};

export const updateIdea = async (id, { title, content }) => {
  try {
    const response = await fetch(`${IDEAS_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ title, content })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erreur lors de la mise à jour de l'idée");
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API update idea:', error);
    throw error;
  }
};

export const deleteIdea = async (id) => {
  try {
    const response = await fetch(`${IDEAS_BASE_URL}/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erreur lors de la suppression de l'idée");
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API delete idea:', error);
    throw error;
  }
};

export const toggleIdeaLike = async (id) => {
  try {
    const response = await fetch(`${IDEAS_BASE_URL}/${id}/like`, {
      method: 'POST',
      credentials: 'include'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erreur lors de la mise à jour du like');
    }

    return data;
  } catch (error) {
    console.error('❌ Erreur API toggle like:', error);
    throw error;
  }
};