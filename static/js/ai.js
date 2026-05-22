/**
 * ai.js — AI Recommendation Engine
 * Implements TF-IDF vectorization + Cosine Similarity for content-based filtering.
 * This mirrors the Python Scikit-learn approach (TfidfVectorizer + cosine_similarity),
 * but runs 100% in the browser — no server needed.
 *
 * Algorithm:
 * 1. Build a "document" for each product from name + category + description + keywords
 * 2. Compute TF-IDF vectors for each document
 * 3. Use cosine similarity to find the most similar products
 * 4. Blend with user history for personalized recommendations
 */

const AI = (() => {

  // ─── TF (Term Frequency) ──────────────────────────────────────
  function computeTF(doc) {
    const words = tokenize(doc);
    const freq = {};
    words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });
    const total = words.length || 1;
    const tf = {};
    Object.keys(freq).forEach(w => { tf[w] = freq[w] / total; });
    return tf;
  }

  // ─── IDF (Inverse Document Frequency) ────────────────────────
  function computeIDF(docs) {
    const N = docs.length;
    const dfCount = {};
    docs.forEach(doc => {
      const uniqueWords = new Set(tokenize(doc));
      uniqueWords.forEach(w => { dfCount[w] = (dfCount[w] || 0) + 1; });
    });
    const idf = {};
    Object.keys(dfCount).forEach(w => {
      idf[w] = Math.log((N + 1) / (dfCount[w] + 1)) + 1; // smooth IDF
    });
    return idf;
  }

  // ─── TF-IDF Vector ────────────────────────────────────────────
  function computeTFIDF(tf, idf) {
    const vec = {};
    Object.keys(tf).forEach(w => {
      vec[w] = tf[w] * (idf[w] || 1);
    });
    return vec;
  }

  // ─── Cosine Similarity ────────────────────────────────────────
  function cosineSimilarity(vecA, vecB) {
    const allKeys = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
    let dot = 0, magA = 0, magB = 0;
    allKeys.forEach(k => {
      const a = vecA[k] || 0;
      const b = vecB[k] || 0;
      dot += a * b;
      magA += a * a;
      magB += b * b;
    });
    if (magA === 0 || magB === 0) return 0;
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }

  // ─── Tokenizer ────────────────────────────────────────────────
  function tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOP_WORDS.has(w));
  }

  const STOP_WORDS = new Set([
    'the','and','for','are','but','not','you','all','any','can','had','her',
    'was','one','our','out','day','get','has','him','his','how','its','may',
    'new','now','old','see','two','who','boy','did','let','put','say','she',
    'too','use','with','that','this','from','they','been','have','more','will',
    'than','each','what','your','when','into','over','some','like','very','just'
  ]);

  // ─── Build product document ───────────────────────────────────
  function buildDoc(product) {
    const parts = [
      product.name,
      product.category,
      product.description || '',
      (product.keywords || []).join(' '),
      // Boost category and name by repeating
      product.category,
      product.name
    ];
    return parts.join(' ');
  }

  // ─── Main: Content-Based Recommendations ─────────────────────
  /**
   * Given a target product, return N most similar products.
   * @param {Object} targetProduct - the product to find recommendations for
   * @param {Array}  allProducts   - all products
   * @param {number} n             - how many to return
   */
  function getSimilarProducts(targetProduct, allProducts, n = 6) {
    const docs = allProducts.map(buildDoc);
    const idf = computeIDF(docs);

    const targetDoc = buildDoc(targetProduct);
    const targetTF = computeTF(targetDoc);
    const targetVec = computeTFIDF(targetTF, idf);

    const scores = allProducts
      .filter(p => p.id !== targetProduct.id)
      .map(p => {
        const doc = buildDoc(p);
        const tf = computeTF(doc);
        const vec = computeTFIDF(tf, idf);
        // Blend cosine similarity with rating boost
        const sim = cosineSimilarity(targetVec, vec);
        const ratingBoost = (p.rating || 0) / 5 * 0.1;
        const catBonus = p.category === targetProduct.category ? 0.1 : 0;
        return { product: p, score: sim + ratingBoost + catBonus };
      })
      .sort((a, b) => b.score - a.score);

    return scores.slice(0, n).map(s => s.product);
  }

  // ─── Personalized Recommendations ────────────────────────────
  /**
   * Given a user's view history and interests, recommend products.
   * Combines:
   *   - Products similar to recently viewed items (collaborative-style)
   *   - Products matching user interests (category-based)
   *   - High-rated products not yet seen
   */
  function getPersonalizedRecommendations(userId, allProducts, n = 8) {
    const user = Store.getUsers().find(u => u.id === userId);
    if (!user) return getTopRated(allProducts, n);

    const history = Store.getHistory(userId);
    const viewedIds = new Set(history.viewed);
    const purchaseIds = new Set(history.purchases || []);

    // Exclude already viewed and purchased
    const unseen = allProducts.filter(p => !viewedIds.has(p.id) && !purchaseIds.has(p.id));

    // If no history, use interests + top rated
    if (history.viewed.length === 0) {
      return getByInterests(user, unseen, n);
    }

    // Score each unseen product
    const docs = allProducts.map(buildDoc);
    const idf = computeIDF(docs);

    // Build a "user profile vector" by averaging vectors of viewed products
    const viewedProducts = history.viewed
      .slice(0, 5) // use last 5 viewed
      .map(id => allProducts.find(p => p.id === id))
      .filter(Boolean);

    if (viewedProducts.length === 0) return getByInterests(user, unseen, n);

    // Average the TF-IDF vectors of viewed products
    const profileVec = {};
    viewedProducts.forEach(vp => {
      const tf = computeTF(buildDoc(vp));
      const vec = computeTFIDF(tf, idf);
      Object.keys(vec).forEach(k => {
        profileVec[k] = (profileVec[k] || 0) + vec[k] / viewedProducts.length;
      });
    });

    const scores = unseen.map(p => {
      const tf = computeTF(buildDoc(p));
      const vec = computeTFIDF(tf, idf);
      let sim = cosineSimilarity(profileVec, vec);

      // Boost if matches user interests
      if ((user.interests || []).includes(p.category)) sim += 0.15;

      // Rating boost
      sim += (p.rating || 0) / 5 * 0.08;

      return { product: p, score: sim };
    }).sort((a, b) => b.score - a.score);

    return scores.slice(0, n).map(s => s.product);
  }

  // ─── Top Rated fallback ───────────────────────────────────────
  function getTopRated(products, n = 8) {
    return [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, n);
  }

  // ─── Interest-based fallback ──────────────────────────────────
  function getByInterests(user, products, n = 8) {
    const interests = user.interests || [];
    if (interests.length === 0) return getTopRated(products, n);

    const inInterest = products.filter(p => interests.includes(p.category));
    const others = products.filter(p => !interests.includes(p.category));

    const sorted = [
      ...inInterest.sort((a, b) => (b.rating || 0) - (a.rating || 0)),
      ...others.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    ];
    return sorted.slice(0, n);
  }

  // ─── Search with TF-IDF relevance ────────────────────────────
  function searchProducts(query, allProducts) {
    if (!query.trim()) return allProducts;
    const q = query.toLowerCase();

    // Quick exact/prefix match first
    const directMatches = allProducts.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.keywords || []).some(k => k.includes(q))
    );

    if (directMatches.length > 0) return directMatches;

    // Fallback: TF-IDF similarity against query
    const docs = allProducts.map(buildDoc);
    const idf = computeIDF(docs);
    const qTF = computeTF(query);
    const qVec = computeTFIDF(qTF, idf);

    return allProducts
      .map(p => {
        const tf = computeTF(buildDoc(p));
        const vec = computeTFIDF(tf, idf);
        return { product: p, score: cosineSimilarity(qVec, vec) };
      })
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(s => s.product);
  }

  // ─── Recommendation Analytics ─────────────────────────────────
  function getAnalytics(allProducts, allOrders) {
    const categoryCount = {};
    allProducts.forEach(p => {
      categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
    });

    const totalRevenue = allOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const avgRating = allProducts.reduce((s, p) => s + (p.rating || 0), 0) / (allProducts.length || 1);
    const topCategory = Object.entries(categoryCount).sort((a,b)=>b[1]-a[1])[0];

    return {
      totalProducts: allProducts.length,
      avgRating: avgRating.toFixed(1),
      topCategory: topCategory ? topCategory[0] : 'N/A',
      totalRevenue,
      categoryBreakdown: categoryCount
    };
  }

  // Public API
  return {
    getSimilarProducts,
    getPersonalizedRecommendations,
    searchProducts,
    getAnalytics,
    getTopRated,
  };
})();
