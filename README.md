# Mixtas — fashion store with checkout, accounts and returns

![Mixtas home page](preview.webp)

**Live:** https://albinademaj.github.io/Mixtas/

Mixtas is a fictional clothing brand from Prishtinë that makes outerwear, denim, dresses and basics in small runs. The first version of this project was a static page that listed products from a public API. It has been rebuilt as a complete online store, from browsing to returns, with a store admin behind it.

There is no server. Everything (bag, accounts, orders, stock) is stored in the browser with `localStorage`, so the site runs on GitHub Pages and every flow can be tried for real. Payments are simulated.

## What you can do

**Shoppers**
- **Browse:** categories, types, sizes, price range, sale and in-stock filters, six sort orders, "load more", and filters that live in the URL so a filtered page can be shared. Instant search across the catalogue.
- **Product cards:** second photo on hover, colour switches, sale, new and low-stock badges, and **quick add** by size straight from the grid.
- **Product page:** zoom on hover, colour and size selection with **live stock per size** ("2 left", sold-out sizes disabled), back-in-stock alerts, size guide, delivery estimate by country, details, care, **reviews** (write your own, fit summary, verified buyer badge), related products and recently viewed.
- **Bag:** quantities limited by stock, free-shipping progress.
- **Checkout:** guest or signed in, 11 countries with their own shipping methods and delivery dates, discount codes (`WELCOME15`, `SUMMER20` on dresses, `FREESHIP`), **gift cards** as payment, card validation or cash on delivery in Kosovo, and VAT shown.
- **After buying:** order page with live tracking (placed → packed → shipped with tracking number → delivered), cancel before it's packed, buy again, and **returns** within 30 days (choose items, reason, refund or store credit).
- **Gift cards:** buy €25–€200, get a real code, and spend it at checkout. The balance goes down as you use it.
- **Accounts:** register and sign in (passwords are SHA-256 hashed), order history (including earlier guest orders with the same email), returns and a default address. Plus a wishlist, order tracking by number and email, help and shipping pages, and a contact form.

**Store admin** (`/#/admin`, demo PIN `8642`)
- Overview: revenue, average order, units sold, a 14-day revenue chart, best sellers and a **restock list** of low or sold-out sizes.
- Orders: search, filter, expand for details, fulfil step by step (with tracking number) or cancel, which puts the items back in stock.
- Returns: approve or reject, mark as received (restocks the items) and refund.
- Products: change prices and sale prices, hide or show products, and edit **stock per colour and size**.
- Customers (accounts and guests) with spend, review moderation, inbox and subscribers, sample data and reset.

## Tech

React 19 · Vite · Tailwind CSS · React Router (hash routing for GitHub Pages) · Framer Motion · Lucide icons · Web Crypto

## Project layout

```
app/            source code (Vite project)
  src/data/     catalogue, sizes, shipping zones, promo codes, FAQ
  src/lib/      pricing, totals, delivery dates, validation, hashing
  src/store/    state, persistence, stock, order flow, returns
  src/pages/    shop pages and admin/
assets/ images/ index.html 404.html   built site, served by GitHub Pages
```

## Run it locally

```bash
npm run setup     # install dependencies in app/
npm run dev       # http://localhost:5173
npm run build     # rebuild the site into the repository root
```

Photos from [Pexels](https://www.pexels.com/). Built by [Albina Demaj](https://github.com/AlbinaDemaj).
