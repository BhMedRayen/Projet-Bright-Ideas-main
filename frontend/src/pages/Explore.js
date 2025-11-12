import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchExploreIdeas, toggleIdeaLike } from '../api/api';

const Explore = () => {
  const [user, setUser] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [likeProcessing, setLikeProcessing] = useState({});
  const navigate = useNavigate();

  const loadIdeas = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchExploreIdeas();
      setIdeas(data.ideas || []);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des idées du réseau');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/signin', { replace: true });
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role === 'admin') {
      navigate('/admin', { replace: true });
      return;
    }

    setUser(userData);
    loadIdeas();
  }, [navigate, loadIdeas]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/signin', { replace: true });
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

  const handleToggleLike = async (ideaId) => {
    setError('');
    setLikeProcessing((prev) => ({ ...prev, [ideaId]: true }));

    try {
      const data = await toggleIdeaLike(ideaId);
      if (data.idea) {
        setIdeas((prev) => prev.map((idea) => (idea._id === data.idea._id ? data.idea : idea)));
      }
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du like');
    } finally {
      setLikeProcessing((prev) => {
        const { [ideaId]: _removed, ...rest } = prev;
        return rest;
      });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200">
        <p className="text-lg text-gray-600">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200">
      <header className="border-b border-white/40 bg-white/80 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg">
              🌐
            </div>
            <div>
              <p className="font-semibold text-gray-900">Bright Ideas • Explorer</p>
              <p className="text-xs text-gray-500">Les inspirations de la communauté</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/accueil')}
              className="px-4 py-2 rounded-full border border-white/70 bg-white/60 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-white transition shadow-sm"
            >
              Mes idées
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-full bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition shadow-md"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif text-gray-900">Idées de la communauté</h1>
            <p className="text-gray-500 mt-1">Découvrez, soutenez et likez les idées des autres utilisateurs.</p>
          </div>
          <button
            onClick={loadIdeas}
            className="px-4 py-2 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gray-300 hover:text-gray-900 transition bg-white shadow-sm"
          >
            Actualiser
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {loading && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center text-gray-500">
            Chargement des idées...
          </div>
        )}

        {!loading && ideas.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center text-gray-500">
            Aucune idée à afficher pour le moment. Revenez bientôt !
          </div>
        )}

        <div className="space-y-4">
          {ideas.map((idea) => {
            const liked = hasUserLiked(idea);
            const likeCount = idea.likes ? idea.likes.length : 0;

            return (
              <article key={idea._id} className="relative overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl border border-white/70 p-6 shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-blue-50 opacity-70"></div>
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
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
                  <button
                    type="button"
                    onClick={() => handleToggleLike(idea._id)}
                    disabled={likeProcessing[idea._id]}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full border transition ${
                      liked
                        ? 'border-red-200 bg-red-50 text-red-600'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    } disabled:opacity-60 shadow-sm`}
                  >
                    <span>{liked ? '❤️' : '🤍'}</span>
                    <span>{likeCount}</span>
                  </button>
                </div>

                <p className="relative text-gray-700 mt-4 whitespace-pre-wrap leading-relaxed">{idea.content}</p>

                {likeCount > 0 && (
                  <p className="relative text-xs text-gray-500 mt-4">
                    {likeCount === 1 ? '1 personne aime cette idée' : `${likeCount} personnes aiment cette idée`}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default Explore;
