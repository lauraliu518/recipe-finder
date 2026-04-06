export default function RecipeCard({
  recipe,
  onFavorite,
  onViewDetails,
  isFavorite = false,
  showFavoriteButton = true
}) {
  return (
    <div className="recipe-card">
      <h3>{recipe.title}</h3>
      {recipe.image && (
        <img src={recipe.image} alt={recipe.title} width="100" />
      )}
      <div className="recipe-card-actions">
        {showFavoriteButton && (
          <button
            type="button"
            onClick={() => onFavorite(recipe)}
            disabled={isFavorite}
          >
            {isFavorite ? "Saved" : "Add to favorites"}
          </button>
        )}
        {onViewDetails && (
          <button type="button" onClick={() => onViewDetails(recipe.id)}>
            View details
          </button>
        )}
      </div>
    </div>
  );
}