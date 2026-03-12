# 🍲 Kusina – Free Filipino Restaurant Ordering System

A **free, no-backend** restaurant ordering website that works by sending orders directly to **Facebook Messenger**. Built for small Filipino restaurants and cafés.

---

## ✨ Features

- 📱 Mobile-first responsive design
- 🛒 Add-to-cart with quantity controls
- 📋 Category menu navigation (auto-scroll highlight)
- 👤 Customer info form (name, phone, address)
- 🚀 Delivery / Pickup / Dine-in options
- 💳 GCash, PayMaya, COD, or Cashier payment
- 💬 Auto-generates formatted order → opens Messenger
- 🔲 QR Code page for dine-in customers
- 💾 Cart saved to localStorage (survives page refresh)
- ⭐ Bestseller badges
- 🔔 Toast notifications

---

## 📁 Project Structure

```
kusina/
├── index.html          ← Main ordering page
├── qr.html             ← QR code generator for dine-in
├── vercel.json         ← Vercel deployment config
├── css/
│   └── style.css       ← All styles
├── js/
│   └── app.js          ← All JavaScript
└── data/
    └── menu.json       ← ⭐ Edit this to customize your menu!
```

---

## ⚙️ Setup (5 Minutes)

### Step 1 — Edit `data/menu.json`

Open `data/menu.json` and update the `restaurant` section:

```json
"restaurant": {
  "name": "Your Restaurant Name",
  "tagline": "Your Tagline Here",
  "phone": "09XXXXXXXXX",
  "address": "Your Address, City",
  "messenger_username": "YourFacebookPageUsername",
  "facebook_page_id": "YourPageNumericID",
  "logo_emoji": "🍜",
  "delivery_fee": 50,
  "gcash_number": "09XXXXXXXXX",
  "paymaya_number": "09XXXXXXXXX",
  "open_hours": "Mon–Sun: 7:00 AM – 9:00 PM"
}
```

#### How to find your Messenger username:
1. Go to your Facebook Page
2. Click **Settings → Page Info**
3. Copy the **Username** (without @)
4. Set `messenger_username` to that value

Example: if your page is `facebook.com/aling.rosa.kusina`, set:
```json
"messenger_username": "aling.rosa.kusina"
```

### Step 2 — Add Your Menu Items

Edit the `items` array in `menu.json`:

```json
{
  "id": "unique-id-001",       ← Must be unique
  "category": "rice-meals",   ← Must match a category id
  "name": "Adobo",
  "description": "Classic Filipino pork adobo",
  "price": 85,
  "emoji": "🍖",
  "available": true,           ← Set false to mark as unavailable
  "bestseller": true           ← Shows ⭐ Bestseller badge
}
```

### Step 3 — Add/Remove Categories

Edit the `categories` array:

```json
{
  "id": "rice-meals",          ← Used to link items to this category
  "name": "Rice Meals",
  "emoji": "🍚",
  "description": "Sarap na ulam kasama ang kanin"
}
```

---

## 🚀 Deploy to Vercel (Free)

### Option A — GitHub (Recommended)

1. Create a free account at [vercel.com](https://vercel.com)
2. Push this project to a GitHub repository
3. In Vercel: **New Project → Import from GitHub**
4. Select your repository → Click **Deploy**
5. Done! Your site is live at `your-project.vercel.app`

### Option B — Vercel CLI

```bash
npm install -g vercel
cd kusina
vercel
```

### Option C — Drag & Drop

1. Go to [vercel.com/new](https://vercel.com/new)
2. Drag and drop the entire `kusina` folder
3. Deploy!

---

## 🔲 QR Code Setup

1. After deploying, visit `your-site.vercel.app/qr`
2. The QR code is auto-generated pointing to your menu
3. Click **Download QR Code** to save as PNG
4. Print and place on tables, counter, or door

---

## 💬 How the Messenger Ordering Works

1. Customer fills in their order form
2. System generates a formatted message like:

```
Hello! I would like to place an order. 🍽️

📋 ITEMS:
• 2x Adobo sa Gata — ₱170
• 1x Halo-Halo — ₱85

💰 Subtotal: ₱255
🛵 Delivery Fee: ₱50
💵 TOTAL: ₱305

👤 Name: Juan Dela Cruz
📱 Phone: 09123456789
📍 Address: 123 Rizal St, Cadiz City
🚀 Order Type: Delivery
💳 Payment: GCash

Please confirm my order. Salamat! 🙏
```

3. Messenger opens with this message pre-filled
4. Customer presses **Send**
5. You confirm in Messenger and arrange payment!

---

## 🎨 Customization

### Change Colors

Edit the CSS variables in `css/style.css` at the top:

```css
:root {
  --clay:       #C4622D;  ← Primary color (buttons, accents)
  --brown:      #4A2C0A;  ← Dark backgrounds
  --cream:      #FDF6EC;  ← Page background
  --gold:       #E8A838;  ← Accent highlights
}
```

### Change Font

Replace `Playfair Display` and `DM Sans` in the Google Fonts import in `style.css`.

---

## 📱 Payment Methods

This system does NOT process payments. All payments are handled manually:

| Method | How |
|--------|-----|
| GCash | Customer sends to your GCash number |
| PayMaya | Customer sends to your PayMaya number |
| Cash on Delivery | Pay upon delivery |
| Cashier | Pay at the store counter |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| HTML5 | Page structure |
| CSS3 | Styling & animations |
| Vanilla JavaScript | All functionality |
| JSON | Menu data storage |
| QRCode.js | QR code generation |
| Vercel | Free hosting |
| Facebook Messenger | Order receiving |

**No backend. No database. No server costs. 100% Free.**

---

## ❓ FAQ

**Q: Do I need a Facebook Page?**  
A: Yes, customers will send orders to your Facebook Page Messenger.

**Q: Can I use this without a Facebook Page?**  
A: Yes — customers can use the "Copy Order Text" button and send it via any chat app.

**Q: How do I update the menu?**  
A: Edit `data/menu.json` and redeploy to Vercel (or push to GitHub for auto-deploy).

**Q: Is this really free?**  
A: Yes. Vercel's free tier handles small restaurant traffic easily.

**Q: Can multiple restaurants use this?**  
A: Yes, just fork/copy the project and edit `menu.json` for each restaurant.

---

## 📞 Support

Built with ❤️ for Filipino small businesses.  
Feel free to modify and share freely!

---

*"Lutong Bahay, Pampamilyang Pagmamahal"*
