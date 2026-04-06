import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import {
  TTL,
  buildIngredientsKey,
  buildRecipeKey,
  buildSearchKey,
  getOrSetCache,
} from "./cache.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT;
const API_KEY = process.env.SPOONACULAR_API_KEY;
const BASE_URL = process.env.BASE_URL;

// in-memory favorites
let favorites = [];

//root route check
app.get("/", (req, res) => {
  res.send("API running");
});

//Keyword search 
//https://spoonacular.com/food-api/docs#Search-Recipes-Complex
app.get("/recipes/search", async (req, res) => {
    const { query, page = 1 } = req.query;
  
    try {
      const cacheKey = buildSearchKey(query, page);
      const value = await getOrSetCache(cacheKey, TTL.search, async () => {
        const response = await axios.get(
          `${BASE_URL}/recipes/complexSearch`,
          {
            params: {
              query,
              number: 20,
              offset: (page - 1) * 20,
              apiKey: process.env.SPOONACULAR_API_KEY,
            },
          }
        );

        return response.data;
      });

      res.json(value);
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ error: "Search failed" });
    }
  });

//Ingredients search 
//https://spoonacular.com/food-api/docs#Search-Recipes-by-Ingredients
app.get("/recipes/findByIngredients", async (req, res) => {
    const { ingredients, page = 1 } = req.query;

    try {
        const cacheKey = buildIngredientsKey(ingredients, page);
        const value = await getOrSetCache(
          cacheKey,
          TTL.ingredients,
          async () => {
            const response = await axios.get(
              `${BASE_URL}/recipes/findByIngredients`,
              {
                  params: {
                  ingredients,
                  number: 20,
                  offset: (page - 1) * 20,
                  apiKey: API_KEY
                  }
              }
            );

            return response.data;
          }
        );

        res.json(value);
    } catch (err) {
        res.status(500).json({ error: "Ingredient search failed" });
    }
});

//Get recipe details 
//https://spoonacular.com/food-api/docs#Get-Recipe-Information
app.get("/recipes/:id", async (req, res) => {
 const { id } = req.params;

 try {
   const cacheKey = buildRecipeKey(id);
   const value = await getOrSetCache(cacheKey, TTL.recipe, async () => {
     const response = await axios.get(
       `${BASE_URL}/recipes/${id}/information`,
       {
         params: { apiKey: API_KEY }
       }
      );

     return response.data;
   });

   res.json(value);
 } catch (err) {
   res.status(500).json({ error: "Failed to fetch recipe details" });
 }
});

//Get favourites
app.get("/favorites", (req, res) => {
    res.json(favorites);
});

//Add favourite
app.post("/favorites", (req, res) => {
    const recipe = req.body;

    // avoid duplicates
    if (!favorites.find(r => r.id === recipe.id)) {
        favorites.push(recipe);
    }

    res.json(favorites);
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });