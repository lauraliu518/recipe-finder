import { useState } from "react";
import RecipeCard from "./RecipeCard";
import RecipeDetail from "./RecipeDetails";

const API = "http://localhost:5000";

export default function SearchPage({
  favoritesCount,
  favoriteIds,
  onAddFavorite,
  onGoToFavorites
}) {
  const [query, setQuery] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [mode, setMode] = useState("keyword"); // keyword | ingredients
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const searchRecipes = async () => {
    if (!query) return;

    const url =
      mode === "keyword"
        ? `${API}/recipes/search?query=${query}`
        : `${API}/recipes/findByIngredients?ingredients=${query}`;

    const res = await fetch(url);
    const data = await res.json();
    setRecipes(data.results || data);
  };

  const fetchRecipeDetails = async (id) => {
    try {
      setLoadingDetail(true);
      const res = await fetch(`${API}/recipes/${id}`);
      const data = await res.json();
      setSelectedRecipe(data);
    } catch (err) {
      console.error("Failed to fetch recipe details", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  if (selectedRecipe) {
    return <RecipeDetail recipe={selectedRecipe} onBack={() => setSelectedRecipe(null)} />;
  }

  return (
    <>
      <button type="button" onClick={onGoToFavorites}>
        Favorites 
      </button>

      {/* Search mode toggle bar */}
      <div className="search-mode-toggle" role="group" aria-label="Search mode">
        <button
          type="button"
          className={
            mode === "keyword"
              ? "search-mode-btn search-mode-btn--active"
              : "search-mode-btn"
          }
          onClick={() => setMode("keyword")}
          aria-pressed={mode === "keyword"}
        >
          Keyword
        </button>
        <button
          type="button"
          className={
            mode === "ingredients"
              ? "search-mode-btn search-mode-btn--active"
              : "search-mode-btn"
          }
          onClick={() => setMode("ingredients")}
          aria-pressed={mode === "ingredients"}
        >
          Ingredients
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search by ${mode === "keyword" ? "keyword" : "ingredients"}`}
      />

      <button type="button" onClick={searchRecipes}>
        Search
      </button>

      {loadingDetail && <p>Loading recipe details...</p>}

      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            onFavorite={onAddFavorite}
            onViewDetails={fetchRecipeDetails}
            isFavorite={favoriteIds.has(recipe.id)}
          />
        ))}
      </div>
    </>
  );
}
