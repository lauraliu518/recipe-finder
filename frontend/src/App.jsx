import { useEffect, useMemo, useState } from "react";
import SearchPage from "./components/SearchPage";
import FavoritesPage from "./components/FavoritesPage";

const API = "http://localhost:5000";

export default function App() {
  const [page, setPage] = useState("search"); // search | favorites
  const [favorites, setFavorites] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const fetchFavorites = async () => {
    try {
      setLoadingFavorites(true);
      const res = await fetch(`${API}/favorites`);
      const data = await res.json();
      setFavorites(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load favorites", err);
    } finally {
      setLoadingFavorites(false);
    }
  };

  const addFavorite = async (recipe) => {
    const res = await fetch(`${API}/favorites`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(recipe)
    });

    const data = await res.json();
    setFavorites(Array.isArray(data) ? data : []);
  };

  const favoriteIds = useMemo(
    () => new Set(favorites.map((recipe) => recipe.id)),
    [favorites]
  );

  useEffect(() => {
    fetchFavorites();
  }, []);

  return (
    <div>
      <h1>Recipe Finder</h1>

      {page === "search" ? (
        <SearchPage
          favoritesCount={favorites.length}
          favoriteIds={favoriteIds}
          onAddFavorite={addFavorite}
          onGoToFavorites={() => {
            setPage("favorites");
            fetchFavorites();
          }}
        />
      ) : (
        <>
          <button type="button" onClick={() => setPage("search")}>
            Back to Search
          </button>
          <FavoritesPage
            favorites={favorites}
            loading={loadingFavorites}
            onRefresh={fetchFavorites}
          />
        </>
      )}
    </div>
  );
}