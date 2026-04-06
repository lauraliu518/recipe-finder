const cache = new Map();
//TTLs
export const TTL = {
  search: 10 * 60 * 1000,        // 10 min
  ingredients: 15 * 60 * 1000,   // 15 min
  recipe: 60 * 60 * 1000         // 1 hour
};

// Normalize text
function normalize(text) {
    const w = String(text || "")
    .toLowerCase()// lowercase
    .trim()// trim spaces
    .replace(/\s+/g, " ");// collapse multiple spaces
    
    // empty string
    if (w === "") return "";
    // remove trailing s (eggs)
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) {
        return w.slice(0, -1);
    }
    // remove trailing ies (berries)
    if (w.length > 4 && w.endsWith("ies")) {
      return w.slice(0, -3) + "y";
    }
    // remove trailing oes,ches,shes,xes,zes,ges (tomatoes, sandwiches, etc.)
    if (w.length > 4 && /(oes|ches|shes|xes|zes|ges)$/.test(w)) {
      return w.slice(0, -2);
    }
    return w;
}

//normalize ingredients
function normalizeIngredients(input) {
    // convert input to string and split into array
    const rawList = String(input || "").split(",");

    const cleanedList = [];
    const seen = new Set(); // to avoid duplicates
  
    for (let i = 0; i < rawList.length; i++) {
      const item = normalize(rawList[i]); 
  
      // skip empty values
      if (item === "") {
        continue;
      }

      // skip duplicates
      if (seen.has(item)) {
        continue;
      }
  
      seen.add(item);
      cleanedList.push(item);
    }
  
    cleanedList.sort();
    return cleanedList.join(",");
  }

// search key
export function buildSearchKey(query, page = 1) {
  return `search:${normalize(query)}:page:${page}`;
}
// ingredients key
export function buildIngredientsKey(ingredients, page = 1) {
  return `ingredients:${normalizeIngredients(ingredients)}:page:${page}`;
}
// recipe key
export function buildRecipeKey(id) {
  return `recipe:${id}`;
}

export async function getOrSetCache(key, ttl, fetchFn) {
  const entry = cache.get(key);

  if (entry) {
    if (Date.now() <= entry.expiry) {
      console.log(`Cache hit for key: ${key}`);
      return entry.data;
    }
    console.log(`Cache expired for key: ${key}`);
    cache.delete(key);
  }

  console.log(`Cache miss for key: ${key}`);
  const data = await fetchFn();
  console.log(`Cache set for key: ${key}`);
  cache.set(key, {
    data,
    expiry: Date.now() + ttl
  });
  return data;
}