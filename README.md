# recipe-finder 

TTLs:
- Search query results: 5-15 minutes
- Ingredient-based results: 10-30 minutes
- Recipe details by ID: 1-24 hours

### Cache key design

Cache keys should be deterministic and normalized so equivalent inputs map to the same key.

Use endpoint-scoped prefixes to avoid collisions:
- `search:<normalized-query>`
- `ingredients:<normalized-ingredient-list>`
- `recipe:<normalized-id>`

### Normalization rules

#### Search query key

Normalize query text by:
1. Trimming whitespace
2. Lowercasing
3. Collapsing repeated internal spaces to one space
4. (Optional) Applying Unicode normalization for edge cases

Example:
- `" Chicken   Soup "` and `"chicken soup"` -> `search:chicken soup`

#### Ingredient list key (order-insensitive)

Normalize each ingredient by:
1. Trimming whitespace
2. Lowercasing
3. Collapsing repeated spaces
4. Removing empty values
5. Deduplicating

Then normalize the list by:
1. Sorting alphabetically
2. Joining with a stable separator such as `|`

Example:
- `["Tomato", " basil ", "GARLIC"]`
- `["garlic", "tomato", "basil"]`
- both -> `ingredients:basil|garlic|tomato`

#### Recipe ID key

Normalize ID by:
1. Trimming whitespace
2. Converting to a consistent string format
3. Lowercasing only if IDs are case-insensitive

Example:
- `" 12345 "` -> `recipe:12345`

### Request handling flow

For each backend route:
1. Build normalized cache key.
2. Check cache entry:
   - hit and not expired: return cached payload
   - missing or expired: fetch from external API
3. Store fresh response with expiration timestamp.
4. Return response to client.

Implementation notes:
- Prefer not caching transient upstream failures (e.g., 5xx errors).
- Remove expired entries on access (lazy cleanup) and/or via periodic cleanup.
- If traffic grows, consider in-flight request deduplication to avoid stampedes.
- For multi-instance deployments, move to a shared cache (for example, Redis).
