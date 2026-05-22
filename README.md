# 🤖 ShopSense AI — Smart Product Recommendation Web App

A fully functional AI-powered e-commerce web application that runs **100% in your browser** — no backend, no database, no server setup required.

---

## 🚀 How to Run (VS Code — No Setup Needed)

### Method 1: Live Server (Recommended)
1. Open the `smart-product-recommendation/` folder in **VS Code**
2. Install the **Live Server** extension (by Ritwick Dey) from the Extensions panel
3. Right-click on `index.html` → **"Open with Live Server"**
4. Browser opens at `http://127.0.0.1:5500` — you're done! ✅

### Method 2: Direct Browser
1. Simply **double-click** `index.html` — it opens directly in your browser
2. All features work without any server

---

## 🔑 Demo Login Credentials

| Role  | Email            | Password  |
|-------|-----------------|-----------|
| User  | user@demo.com   | demo123   |
| Admin | admin@demo.com  | admin123  |

---

## ✨ Features

### For Users
- 🔐 **Register & Login** with session management
- 🛍️ **Browse 34+ products** across 6 categories
- 🔍 **Smart search** powered by TF-IDF relevance ranking
- 🤖 **AI Recommendations** — "Recommended for You" based on browsing history
- 📦 **Product detail pages** with similar product suggestions
- 🛒 **Full shopping cart** — add, remove, update quantity
- 💳 **Checkout** with simulated Razorpay payment gateway
- 📊 **User Dashboard** — orders, browsing history, personalized picks

### For Admins
- ➕ **Add/Edit/Delete products** from the dashboard
- 👥 **View all registered users**
- 📋 **View all orders** with totals
- 📈 **Recommendation Analytics** panel

---

## 🤖 AI Recommendation Engine

The AI system is implemented in `static/js/ai.js` and mirrors Python's Scikit-learn approach:

```
Python Scikit-learn          →    Browser JavaScript (ai.js)
─────────────────────────────────────────────────────────────
TfidfVectorizer              →    computeTFIDF()
cosine_similarity()          →    cosineSimilarity()
CountVectorizer              →    computeTF() + tokenize()
IDF calculation              →    computeIDF()
User-item matrix             →    Store.getHistory() in data.js
```

### How it works:
1. **Tokenization** — each product's name + category + description + keywords is tokenized (stop words removed)
2. **TF-IDF Vectorization** — Term Frequency × Inverse Document Frequency weights are computed
3. **Cosine Similarity** — angle between two product vectors determines similarity (0–1 score)
4. **Personalization** — user's viewed product vectors are averaged into a "profile vector", then matched against unseen products
5. **Blending** — similarity score is boosted by product rating and category match for better results

---

## 📁 Project Structure

```
smart-product-recommendation/
├── index.html                  ← Main SPA (all pages in one file)
├── static/
│   ├── css/
│   │   └── style.css           ← Complete stylesheet (Playfair + DM Sans)
│   └── js/
│       ├── data.js             ← Product dataset + localStorage store
│       ├── ai.js               ← TF-IDF + Cosine Similarity engine
│       └── app.js              ← App logic (routing, auth, cart, checkout, admin)
└── README.md
```

---

## 💾 Data Storage

All data is saved in **localStorage** (browser storage):

| Key                    | Contents                        |
|------------------------|---------------------------------|
| `sai_products`         | All products (editable by admin)|
| `sai_users`            | Registered users                |
| `sai_currentUser`      | Active session                  |
| `sai_cart`             | Shopping cart items             |
| `sai_orders`           | Placed orders                   |
| `sai_history_{userId}` | Browsing + search history       |

To **reset all data**, open browser DevTools → Application → Local Storage → Clear All.

---

## 🔌 Razorpay Integration

The checkout includes a **simulated Razorpay payment modal** that shows:
- UPI / Google Pay / PhonePe
- Credit / Debit Card
- Net Banking

In a real production app, replace the `simulateRazorpay()` function in `app.js` with the actual Razorpay SDK:

```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

```javascript
const options = {
  key: 'rzp_test_YOUR_KEY_HERE',
  amount: total * 100, // in paise
  currency: 'INR',
  name: 'ShopSense AI',
  handler: function(response) { finalizeOrder(...) },
};
new Razorpay(options).open();
```

---

## 🛠️ Tech Stack (No Installation Needed)

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | HTML5, CSS3, Vanilla JavaScript     |
| AI Engine    | Custom TF-IDF + Cosine Similarity   |
| Storage      | Browser localStorage                |
| Fonts        | Google Fonts (Playfair Display, DM Sans, Space Mono) |
| Payment      | Razorpay (simulated)                |

---

## 📝 Notes

- All 34 sample products are pre-loaded automatically on first launch
- The AI recommendations update in real-time as you browse products
- Admin can add/edit/delete products — changes persist in localStorage
- For a full production version with MySQL + Flask backend, see the companion `requirements.txt` and `schema.sql`

---

Made with ❤️ — runs 100% offline in VS Code
