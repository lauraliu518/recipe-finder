import RecipeCard from "./RecipeCard";
import { useState } from "react";
import RecipeDetail from "./RecipeDetails";

const API = "http://localhost:5000";

export default function FavoritesPage({
  favorites,
  loading,
  onRefresh
}) {
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const fetchRecipeDetails = async (id) => {
    try {
      const res = await fetch(`${API}/recipes/${id}`);
      const data = await res.json();
      setSelectedRecipe(data);
    } catch (err) {
      console.error("Failed to fetch recipe details", err);
    }
  };

  if (selectedRecipe) {
    return <RecipeDetail recipe={selectedRecipe} onBack={() => setSelectedRecipe(null)} />;
  }

  return (
    <section className="favorites-page">
      <div className="favorites-header">
        <h2>Your Favorites</h2>
        <button type="button" onClick={onRefresh} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {loading && <p>Loading favorites...</p>}

      {!loading && favorites.length === 0 && (
        <p>No favorites saved yet. Add recipes from the Search page.</p>
      )}

      {!loading && favorites.length > 0 && (
        <div className="recipe-grid">
          {favorites.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              showFavoriteButton={false}
              onViewDetails={fetchRecipeDetails}
            />
          ))}
        </div>
      )}
    </section>
  );
}
