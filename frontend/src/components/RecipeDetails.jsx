export default function RecipeDetail({ recipe, onBack }) {
    return (
      <div>
        <button onClick={onBack}>Go Back</button>
  
        <h2>{recipe.title}</h2>
  
        <p>
          <strong>Category:</strong>{" "}
          {recipe.dishTypes?.join(", ")}
        </p>
  
        <h3>Ingredients:</h3>
        <ul>
          {recipe.extendedIngredients?.map((ing) => (
            <li key={ing.id}>{ing.original}</li>
          ))}
        </ul>
  
        <h3>Instructions:</h3>
        <p>{recipe.instructions}</p>
      </div>
    );
  }