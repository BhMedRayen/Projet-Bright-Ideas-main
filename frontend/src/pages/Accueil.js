import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMyIdeas, createIdea, updateIdea, deleteIdea, toggleIdeaLike } from '../api/api';

const Accueil = () => {
  const [user, setUser] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // States pour l'édition de profil
  const [editData, setEditData] = useState({
    name: '',
    alias: '',
    email: '',
    dateOfBirth: '',
    address: '',
    profilePhoto: null,
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    showOld: false,
    showNew: false,
    showConfirm: false,
  });

  const [activeTab, setActiveTab] = useState('info');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [ideas, setIdeas] = useState([]);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [ideasError, setIdeasError] = useState('');
  const [ideasSuccess, setIdeasSuccess] = useState('');
  const [newIdea, setNewIdea] = useState({ title: '', content: '' });
  const [savingIdea, setSavingIdea] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);
  const [editIdeaData, setEditIdeaData] = useState({ title: '', content: '' });
  const [updatingIdea, setUpdatingIdea] = useState(false);
  const [likeProcessing, setLikeProcessing] = useState({});
  const [deleteProcessing, setDeleteProcessing] = useState({});

  const navigate = useNavigate();

  const loadIdeas = useCallback(async () => {
    setIdeasLoading(true);
    setIdeasError('');
    try {
      const data = await fetchMyIdeas();
      setIdeas(data.ideas || []);
    } catch (err) {
      setIdeasError(err.message || "Erreur lors du chargement des idées");
    } finally {
      setIdeasLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      window.location.href = '/signin';
      return;
    }

    const userData = JSON.parse(storedUser);
    
    if (userData.role === 'admin') {
      window.location.href = '/admin';
      return;
    }

    setUser(userData);
    setEditData({
      name: userData.name || '',
      alias: userData.alias || '',
      email: userData.email || '',
      dateOfBirth: userData.dateOfBirth ? userData.dateOfBirth.split('T')[0] : '',
      address: userData.address || '',
      profilePhoto: userData.profilePhoto || null,
    });

    loadIdeas();
  }, [loadIdeas]);

  useEffect(() => {
    if (ideasSuccess) {
      const timer = setTimeout(() => setIdeasSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [ideasSuccess]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/signin';
  };

  // Fonctions pour l'édition de profil
  const handleInfoChange = (e) => {
    setEditData({ ...editData, [e.target.id]: e.target.value });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditData({ ...editData, profilePhoto: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.id]: e.target.value });
  };

  const handleSaveInfo = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const bodyData = {
        name: editData.name,
        alias: editData.alias,
        email: editData.email,
        dateOfBirth: editData.dateOfBirth,
        address: editData.address,
      };
      
      // Ajouter la photo si elle a été changée et qu'elle est en base64
      if (editData.profilePhoto && editData.profilePhoto.startsWith('data:')) {
        bodyData.profilePhoto = editData.profilePhoto;
      }

      console.log('Envoi des données:', bodyData);

      const response = await fetch('http://localhost:5000/api/auth/update-profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Erreur lors de la mise à jour");
      }

      setSuccess('Informations mises à jour avec succès !');
      setLoading(false);
      
      const updatedUser = {
        ...data.user,
        profilePhoto: editData.profilePhoto || data.user.profilePhoto
      };
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      setTimeout(() => {
        setShowEditModal(false);
        setShowProfileModal(false);
      }, 1500);

    } catch (err) {
      setError(err.message || "Erreur lors de la mise à jour");
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setError('');
    setSuccess('');

    if (!passwordData.oldPassword) {
      setError('Veuillez saisir votre ancien mot de passe');
      return;
    }

    if (!passwordData.newPassword) {
      setError('Veuillez saisir votre nouveau mot de passe');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          oldPassword: passwordData.oldPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Erreur lors du changement de mot de passe");
      }

      setSuccess('Mot de passe changé avec succès !');
      setPasswordData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
        showOld: false,
        showNew: false,
        showConfirm: false,
      });
      setLoading(false);

      setTimeout(() => {
        setShowEditModal(false);
        setShowProfileModal(false);
      }, 1500);

    } catch (err) {
      setError(err.message || "Erreur lors du changement de mot de passe");
      setLoading(false);
    }
  };

  const resetIdeaMessages = () => {
    setIdeasError('');
    setIdeasSuccess('');
  };

  const handleNewIdeaChange = (e) => {
    const { name, value } = e.target;
    setNewIdea((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateIdea = async (e) => {
    e.preventDefault();
    resetIdeaMessages();

    const title = newIdea.title.trim();
    const content = newIdea.content.trim();

    if (!title || !content) {
      setIdeasError('Veuillez renseigner un titre et une description.');
      return;
    }

    setSavingIdea(true);

    try {
      const data = await createIdea({ title, content });
      if (data.idea) {
        setIdeas((prev) => [data.idea, ...prev]);
        setIdeasSuccess('Idée publiée avec succès !');
        setNewIdea({ title: '', content: '' });
      }
    } catch (err) {
      setIdeasError(err.message || "Erreur lors de la création de l'idée");
    } finally {
      setSavingIdea(false);
    }
  };

  const handleStartEditIdea = (idea) => {
    setEditingIdea(idea);
    setEditIdeaData({ title: idea.title, content: idea.content });
    resetIdeaMessages();
  };

  const handleCancelEditIdea = () => {
    setEditingIdea(null);
    setEditIdeaData({ title: '', content: '' });
  };

  const handleUpdateIdea = async (e) => {
    e.preventDefault();
    if (!editingIdea) return;

    resetIdeaMessages();

    const title = editIdeaData.title.trim();
    const content = editIdeaData.content.trim();

    if (!title || !content) {
      setIdeasError('Veuillez renseigner un titre et une description.');
      return;
    }

    setUpdatingIdea(true);

    try {
      const data = await updateIdea(editingIdea._id, { title, content });
      if (data.idea) {
        setIdeas((prev) => prev.map((idea) => (idea._id === data.idea._id ? data.idea : idea)));
        setIdeasSuccess('Idée mise à jour avec succès !');
        handleCancelEditIdea();
      }
    } catch (err) {
      setIdeasError(err.message || "Erreur lors de la mise à jour de l'idée");
    } finally {
      setUpdatingIdea(false);
    }
  };

  const handleDeleteIdea = async (ideaId) => {
    resetIdeaMessages();

    const confirmDelete = window.confirm('Êtes-vous sûr de vouloir supprimer cette idée ?');
    if (!confirmDelete) return;

    setDeleteProcessing((prev) => ({ ...prev, [ideaId]: true }));

    try {
      await deleteIdea(ideaId);
      setIdeas((prev) => prev.filter((idea) => idea._id !== ideaId));
      setIdeasSuccess('Idée supprimée avec succès.');
    } catch (err) {
      setIdeasError(err.message || "Erreur lors de la suppression de l'idée");
    } finally {
      setDeleteProcessing((prev) => {
        const { [ideaId]: _removed, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleToggleLike = async (ideaId) => {
    resetIdeaMessages();

    const targetIdea = ideas.find((idea) => idea._id === ideaId);
    if (!targetIdea) return;
    if (targetIdea.author && targetIdea.author._id === user._id) {
      return;
    }

    setLikeProcessing((prev) => ({ ...prev, [ideaId]: true }));

    try {
      const data = await toggleIdeaLike(ideaId);
      if (data.idea) {
        setIdeas((prev) => prev.map((idea) => (idea._id === data.idea._id ? data.idea : idea)));
      }
    } catch (err) {
      setIdeasError(err.message || 'Erreur lors de la mise à jour du like');
    } finally {
      setLikeProcessing((prev) => {
        const { [ideaId]: _removed, ...rest } = prev;
        return rest;
      });
    }
  };

  const hasUserLiked = (idea) => {
    if (!user) return false;
    const likes = idea.likes || [];
    return likes.some((like) => {
      if (!like) return false;
      if (typeof like === 'string') {
        return like === user._id;
      }
      return like._id === user._id;
    });
  };

  const formatIdeaDate = (idea) => {
    if (!idea.createdAt) return '';
    return new Date(idea.createdAt).toLocaleString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-lg text-gray-600">Chargement...</p>
      </div>
    );
  }

  const userId = user._id;
  const myIdeasCount = ideas.filter((idea) => idea.author && idea.author._id === userId).length;
  const myReceivedLikes = ideas.reduce((total, idea) => {
    if (idea.author && idea.author._id === userId) {
      return total + (idea.likes ? idea.likes.length : 0);
    }
    return total;
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200">
      {/* Header */}
      <header className="border-b border-white/40 bg-white/80 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg">
              💡
            </div>
            <div>
              <p className="font-semibold text-gray-900">Bright Ideas</p>
              <p className="text-xs text-gray-500">Votre espace d'inspiration</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/explore')}
              className="px-4 py-2 rounded-full border border-white/70 bg-white/60 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-white transition shadow-sm"
            >
              Découvrir les idées
            </button>
            <button className="text-gray-600 hover:text-gray-900 text-xl">🔔</button>
            <button className="text-gray-600 hover:text-gray-900 text-xl">📌</button>
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium cursor-pointer"
            >
              <span className="w-8 h-8 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                {user.profilePhoto ? (
                  <img src={user.profilePhoto} alt={user.alias} className="w-full h-full object-cover" />
                ) : (
                  (user.name || user.nom || '?').charAt(0).toUpperCase()
                )}
              </span>
              {user.alias}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Gauche */}
          <aside className="lg:col-span-1">
            <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl border border-white/70 p-6 sticky top-28 text-center shadow-xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 opacity-60 pointer-events-none"></div>
              <div className="relative">
                <div className="w-full h-24 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 rounded-2xl mb-6 shadow-inner"></div>

                <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto -mt-16 mb-4 shadow-xl border-4 border-white overflow-hidden">
                  {user.profilePhoto ? (
                    <img src={user.profilePhoto} alt={user.alias} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-indigo-500">{(user.name || user.nom || '?').charAt(0).toUpperCase()}</span>
                  )}
                </div>

                <h3 className="font-bold text-gray-900 text-lg">{user.name || user.nom}</h3>
                <p className="text-gray-500 text-sm mb-6">@{user.alias}</p>

                <button 
                  onClick={() => setShowProfileModal(true)}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold py-2 rounded-full hover:from-indigo-500 hover:to-purple-500 transition shadow-md">
                  Mon Profil
                </button>
              </div>
            </div>
          </aside>

          {/* Centre - Gestion des idées */}
          <main className="lg:col-span-2 space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-white shadow-xl border border-white/70">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50"></div>
              <div className="relative p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-900">Partager une nouvelle idée</h2>
                    <p className="text-sm text-gray-500 mt-1">Donnez vie à votre créativité en quelques lignes.</p>
                  </div>
                  <div className="hidden md:flex items-center gap-2 text-sm text-gray-500 bg-white/70 px-4 py-2 rounded-full border border-white shadow-sm">
                    <span className="text-lg">✨</span>
                    <span>Les meilleures idées seront mises en avant</span>
                  </div>
                </div>
                <form onSubmit={handleCreateIdea} className="space-y-4">
                  <div>
                    <label htmlFor="idea-title" className="block text-sm font-semibold text-gray-700 mb-2">
                      Titre de l'idée
                    </label>
                    <input
                      id="idea-title"
                      name="title"
                      type="text"
                      value={newIdea.title}
                      onChange={handleNewIdeaChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-200 bg-white/80 shadow-sm"
                      placeholder="Un titre accrocheur"
                    />
                  </div>

                  <div>
                    <label htmlFor="idea-content" className="block text-sm font-semibold text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      id="idea-content"
                      name="content"
                      rows="4"
                      value={newIdea.content}
                      onChange={handleNewIdeaChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-200 bg-white/80 shadow-sm resize-none"
                      placeholder="Décrivez votre idée, le problème résolu et l'impact attendu..."
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingIdea}
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 text-white font-semibold px-6 py-2 rounded-full shadow-lg transition hover:scale-105 disabled:opacity-60"
                    >
                      {savingIdea ? 'Publication...' : 'Publier mon idée'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {ideasError && (
              <div className="bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {ideasError}
              </div>
            )}

            {ideasSuccess && (
              <div className="bg-green-100 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                {ideasSuccess}
              </div>
            )}

            <div className="space-y-4">
              {ideasLoading && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center text-gray-500">
                  Chargement des idées...
                </div>
              )}

              {!ideasLoading && ideas.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center text-gray-500">
                  Aucune idée pour le moment. Soyez le premier à en partager une !
                </div>
              )}

              {!ideasLoading && ideas.map((idea) => {
                const isOwner = idea.author && idea.author._id === user._id;
                const liked = hasUserLiked(idea);
                const likeCount = idea.likes ? idea.likes.length : 0;
                const displayedLikes = (idea.likes || [])
                  .map((like) => (typeof like === 'string' ? null : like?.alias))
                  .filter(Boolean)
                  .slice(0, 4);

                return (
                  <article key={idea._id} className="relative overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl border border-white/70 p-6 shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-blue-50 opacity-70"></div>
                    <div className="relative flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-semibold">
                            {(idea.author?.alias || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{idea.title}</h3>
                            <p className="text-sm text-gray-500 mt-1">
                              par <span className="font-medium text-gray-900">{idea.author?.name || idea.author?.alias}</span> · @{idea.author?.alias}
                            </p>
                            <p className="text-xs text-gray-400">{formatIdeaDate(idea)}</p>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleLike(idea._id)}
                        disabled={isOwner || likeProcessing[idea._id]}
                        className={`flex items-center gap-2 px-3 py-2 rounded-full border transition ${
                          isOwner
                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                            : liked
                              ? 'border-red-200 bg-red-50 text-red-600'
                              : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        } disabled:opacity-60 shadow-sm`}
                      >
                        <span>{liked ? '❤️' : '🤍'}</span>
                        <span>{likeCount}</span>
                      </button>
                    </div>

                    <p className="relative text-gray-700 mt-4 whitespace-pre-wrap leading-relaxed">{idea.content}</p>

                    {displayedLikes.length > 0 && (
                      <p className="relative text-xs text-gray-500 mt-4">
                        Aimé par {displayedLikes.map((alias, index) => (
                          <span key={alias}>
                            {index > 0 && ', '}
                            @{alias}
                          </span>
                        ))}
                        {likeCount > displayedLikes.length && ` et ${likeCount - displayedLikes.length} autre(s)`}
                      </p>
                    )}

                    <div className="relative flex items-center justify-between mt-6">
                      <div className="text-sm text-gray-500 flex items-center gap-2">
                        <span className="text-base">🔥</span>
                        <span>{likeCount === 0 ? 'Aucun like pour le moment' : likeCount === 1 ? '1 like' : `${likeCount} likes`}</span>
                      </div>
                      {isOwner && (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleStartEditIdea(idea)}
                            className="text-indigo-600 hover:text-indigo-800 font-medium"
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteIdea(idea._id)}
                            disabled={deleteProcessing[idea._id]}
                            className="text-red-500 hover:text-red-700 font-medium disabled:opacity-60"
                          >
                            {deleteProcessing[idea._id] ? 'Suppression...' : 'Supprimer'}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </main>

          {/* Sidebar Droit */}
          <aside className="hidden lg:block lg:col-span-1 space-y-4">
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl border border-white/70 p-6 sticky top-28 space-y-4 shadow-xl">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span className="text-xl">📈</span> Mes statistiques
              </h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center justify-between bg-white/70 px-4 py-3 rounded-2xl border border-gray-100 shadow-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Idées publiées</p>
                    <p className="text-2xl font-semibold text-gray-900">{myIdeasCount}</p>
                  </div>
                  <span className="text-2xl">🧠</span>
                </div>
                <div className="flex items-center justify-between bg-white/70 px-4 py-3 rounded-2xl border border-gray-100 shadow-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Likes reçus</p>
                    <p className="text-2xl font-semibold text-gray-900">{myReceivedLikes}</p>
                  </div>
                  <span className="text-2xl">💖</span>
                </div>
              </div>
            </div>
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl border border-white/70 p-6 sticky top-96 space-y-3 shadow-xl">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span className="text-xl">💡</span> Astuces
              </h3>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-2">
                <li>Donnez un titre clair et accrocheur.</li>
                <li>Expliquez le problème et la solution proposée.</li>
                <li>Interagissez avec les idées des autres pour gagner en visibilité.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* Profile Modal */}
      {showProfileModal && !showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-800">
            <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-6 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-white">Profile</h1>
                <p className="text-gray-400 text-sm">Consultez vos informations de profil ici.</p>
              </div>
              <button
                onClick={() => setShowProfileModal(false)}
                className="text-3xl text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {/* Left Column - User Info */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                  <div className="flex flex-col items-center mb-6">
                    <div className="w-32 h-32 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-5xl border-4 border-gray-700 mb-6 overflow-hidden">
                      {user.profilePhoto ? (
                        <img src={user.profilePhoto} alt={user.alias} className="w-full h-full object-cover" />
                      ) : (
                        (user.name || user.nom || '?').charAt(0).toUpperCase()
                      )}
                    </div>
                    <h2 className="text-2xl font-bold text-white text-center">{user.name || user.nom}</h2>
                    <p className="text-green-400 text-sm mb-4">Premium User</p>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400">@</span>
                      <div>
                        <p className="text-xs text-gray-500">Alias</p>
                        <p className="text-white font-medium">@{user.alias}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400">📧</span>
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-white font-medium break-all">{user.email}</p>
                      </div>
                    </div>
                    {user.dateOfBirth && (
                      <div className="flex items-start gap-3">
                        <span className="text-gray-400">🎂</span>
                        <div>
                          <p className="text-xs text-gray-500">Date de naissance</p>
                          <p className="text-white font-medium">
                            {new Date(user.dateOfBirth).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    )}
                    {user.address && (
                      <div className="flex items-start gap-3">
                        <span className="text-gray-400">📍</span>
                        <div>
                          <p className="text-xs text-gray-500">Adresse</p>
                          <p className="text-white font-medium">{user.address}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setShowEditModal(true)}
                    className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition mb-3"
                  >
                    ✏️ Modifier mes informations
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full bg-red-600 text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition"
                  >
                    🚪 Déconnexion
                  </button>
                </div>

                {/* Right Column - Contenu Futur */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex items-center justify-center">
                  <p className="text-gray-400 text-center">Contenu futur</p>
                </div>
              </div>

              {/* Contenu Futur Section */}
              <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                <h3 className="text-2xl font-bold text-white mb-6">📊 Contenu futur</h3>
                <p className="text-gray-400 text-center py-8">Les statistiques et autres informations seront affichées ici prochainement.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-800">
            <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-6 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-white">Modifier le profil</h1>
                <p className="text-gray-400 text-sm">Mettez à jour vos informations</p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-3xl text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-8">
              <div className="flex gap-4 mb-8 border-b border-gray-700">
                <button
                  onClick={() => {
                    setActiveTab('info');
                    setError('');
                    setSuccess('');
                  }}
                  className={`px-4 py-2 font-semibold transition ${
                    activeTab === 'info'
                      ? 'text-blue-400 border-b-2 border-blue-400'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  Informations personnelles
                </button>
                <button
                  onClick={() => {
                    setActiveTab('password');
                    setError('');
                    setSuccess('');
                  }}
                  className={`px-4 py-2 font-semibold transition ${
                    activeTab === 'password'
                      ? 'text-blue-400 border-b-2 border-blue-400'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  Mot de passe
                </button>
              </div>

              {error && (
                <div className="p-4 bg-red-900 border border-red-600 text-red-200 rounded-lg mb-4">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-4 bg-green-900 border border-green-600 text-green-200 rounded-lg mb-4">
                  {success}
                </div>
              )}

              {activeTab === 'info' && (
                <div className="space-y-6">
                  <div>
                    <label htmlFor="profilePhoto" className="block text-sm font-semibold text-gray-300 mb-2">
                      Photo de profil
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-3xl border-4 border-gray-700 flex-shrink-0">
                        {editData.profilePhoto ? (
                          <img src={editData.profilePhoto} alt="Preview" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          (user.name || user.nom || '?').charAt(0).toUpperCase()
                        )}
                      </div>
                      <input
                        id="profilePhoto"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="flex-1 p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-gray-300 mb-2">
                      Nom complet
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={editData.name}
                      onChange={handleInfoChange}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="alias" className="block text-sm font-semibold text-gray-300 mb-2">
                      Alias (nom d'utilisateur)
                    </label>
                    <input
                      id="alias"
                      type="text"
                      value={editData.alias}
                      onChange={handleInfoChange}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={editData.email}
                      onChange={handleInfoChange}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="dateOfBirth" className="block text-sm font-semibold text-gray-300 mb-2">
                      Date de naissance
                    </label>
                    <input
                      id="dateOfBirth"
                      type="date"
                      value={editData.dateOfBirth}
                      onChange={handleInfoChange}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="address" className="block text-sm font-semibold text-gray-300 mb-2">
                      Adresse
                    </label>
                    <textarea
                      id="address"
                      value={editData.address}
                      onChange={handleInfoChange}
                      rows="3"
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleSaveInfo}
                      disabled={loading}
                      className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Sauvegarde...' : '✓ Enregistrer les modifications'}
                    </button>
                    <button
                      onClick={() => setShowEditModal(false)}
                      className="flex-1 bg-gray-700 text-white font-semibold py-3 rounded-lg hover:bg-gray-600 transition"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'password' && (
                <div className="space-y-6">
                  <div>
                    <label htmlFor="oldPassword" className="block text-sm font-semibold text-gray-300 mb-2">
                      Ancien mot de passe
                    </label>
                    <div className="relative">
                      <input
                        id="oldPassword"
                        type={passwordData.showOld ? 'text' : 'password'}
                        value={passwordData.oldPassword}
                        onChange={handlePasswordChange}
                        className="w-full p-3 pr-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordData({ ...passwordData, showOld: !passwordData.showOld })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                      >
                        {passwordData.showOld ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-300 mb-2">
                      Nouveau mot de passe
                    </label>
                    <div className="relative">
                      <input
                        id="newPassword"
                        type={passwordData.showNew ? 'text' : 'password'}
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full p-3 pr-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordData({ ...passwordData, showNew: !passwordData.showNew })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                      >
                        {passwordData.showNew ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-300 mb-2">
                      Confirmer le nouveau mot de passe
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={passwordData.showConfirm ? 'text' : 'password'}
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full p-3 pr-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordData({ ...passwordData, showConfirm: !passwordData.showConfirm })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                      >
                        {passwordData.showConfirm ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleChangePassword}
                      disabled={loading}
                      className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Changement...' : '✓ Changer le mot de passe'}
                    </button>
                    <button
                      onClick={() => setShowEditModal(false)}
                      className="flex-1 bg-gray-700 text-white font-semibold py-3 rounded-lg hover:bg-gray-600 transition"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editingIdea && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-2xl font-semibold text-gray-900">Modifier mon idée</h3>
                <p className="text-sm text-gray-500">Ajustez votre idée et republiez-la instantanément.</p>
              </div>
              <button
                type="button"
                onClick={handleCancelEditIdea}
                className="text-2xl text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateIdea} className="space-y-4">
              <div>
                <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 mb-2">
                  Titre
                </label>
                <input
                  id="edit-title"
                  name="title"
                  type="text"
                  value={editIdeaData.title}
                  onChange={(e) => setEditIdeaData({ ...editIdeaData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Titre de l'idée"
                />
              </div>

              <div>
                <label htmlFor="edit-content" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="edit-content"
                  name="content"
                  rows="4"
                  value={editIdeaData.content}
                  onChange={(e) => setEditIdeaData({ ...editIdeaData, content: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Décrivez votre idée"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancelEditIdea}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={updatingIdea}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {updatingIdea ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accueil;