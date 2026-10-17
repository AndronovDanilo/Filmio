# Filmio — Movie Discovery & Watchlist Web Application

[![Vue.js](https://img.shields.io/badge/Vue.js-3.x-4FC08D?style=flat&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Filmio** is an intuitive, full-stack movie discovery and watchlist management platform built with Vue 3 (Composition API), Express.js, MongoDB, and integrated with The Movie Database (TMDB) API. Featuring a cinematic dark theme with modern glassmorphism aesthetics, responsive layouts, live search, multi-criteria filtering, and JWT-secured user authentication.

---

## 📑 Table of Contents

- [Key Features](#-key-features)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Configuration](#environment-configuration)
  - [Installation & Running](#installation--running)
- [API Overview](#-api-overview)
- [Academic Context (Laboratory Works 1–8)](#-academic-context-laboratory-works-18)
- [License](#-license)

---

## 🌟 Key Features

- **Cinematic Dark Theme & Modern UI/UX:**
  - Crafted with a custom dark color palette (`#0B0F19`, `#111827`, `#1E293B`, `#6366F1`) and subtle ambient glows.
  - Glassmorphic panels with backdrop filters (`backdrop-blur-xl`), animated micro-interactions, and custom slim scrollbars.
  - Fully responsive design engineered with mobile-first breakpoints (`sm`, `md`, `lg`, `xl`, `2xl`).

- **Movie Discovery & Sliders:**
  - **Hero Premiere Showcase:** Swiper carousel highlighting the latest cinematic releases with high-resolution imagery and direct details access.
  - **Curated Sections:** Popular titles, top-rated masterworks, trending releases, and genre spotlights.
  - **Quick Search with Instant Preview:** Real-time search bar with floating preview cards displaying poster thumbnails, release years, and rating badges.

- **Advanced Catalog Filtering & Sorting:**
  - Filter by genre tags, release date ranges, minimum vote counts, and vote average intervals.
  - Sort movies dynamically by popularity, rating, release year, or title.
  - Interactive pagination with page jumping and result counts.

- **Detailed Movie View (`/movies/:id`):**
  - Atmospheric dynamic backdrop layer with subtle radial vignette.
  - Essential metadata: Age rating chips (0+ / 18+), exact release dates, formatted runtime (hours & minutes), and genre badges.
  - Star rating component with glowing visual effects.
  - Direct external links to official IMDb pages.
  - Comprehensive overview / synopsis alongside financial metrics (budget and box office revenue converted to millions of USD).

- **User Authentication & Personal Profile:**
  - Secure registration and login powered by JSON Web Tokens (JWT) and `bcryptjs` password hashing.
  - Client-side real-time form validation via custom RegEx composables with visual checkmarks and error indicators.
  - Personalized profile dashboard with glowing avatar ring, custom avatar image upload, and stats counters.
  - Persistent **Watchlist / Favorites** collection saved directly in MongoDB with one-click heart icon toggle.

---

## 🏗 Architecture & Tech Stack

### Frontend
- **Framework:** [Vue 3](https://vuejs.org/) using `<script setup>` and Composition API
- **State Management:** [Pinia](https://pinia.vuejs.org/) (`userStore`, `filterStore`, `favoriteStore`)
- **Routing:** [Vue Router 4](https://router.vuejs.org/) with client-side navigation guards
- **Styling:** [Tailwind CSS 3](https://tailwindcss.com/) with extended theme tokens, custom glassmorphism utilities, and keyframe animations
- **Sliders:** [Swiper 11](https://swiperjs.com/) with navigation, autoplay, and responsive breakpoints
- **Ratings & Notifications:** `vue-star-rating` and `vue-toastification`
- **HTTP Client:** [Axios](https://axios-http.com/) with interceptors for JWT authorization headers

### Backend
- **Runtime:** [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
- **Database & ODM:** [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/)
- **Authentication:** `jsonwebtoken` (JWT) & `bcryptjs`
- **File Uploads:** `multer` for avatar uploads stored securely in static directory
- **External Integration:** The Movie Database (TMDB) API proxy via Axios to shield API keys and enforce CORS compliance

---

## 📂 Project Structure

```
Filmio/
├── backend/                        # Express.js REST API Server
│   ├── config/                     # Database & server configuration
│   ├── controllers/                # Route handlers (auth, movies, user)
│   ├── middlewares/                # JWT verification, error handling, upload
│   ├── models/                     # Mongoose schemas (User, Favorite)
│   ├── routes/                     # Express route declarations
│   ├── tests/                      # Jest backend test suite
│   ├── .env.example                # Template for backend environment variables
│   ├── package.json                # Backend dependencies and scripts
│   └── server.js                   # Application entry point
│
├── frontend/                       # Vue 3 SPA Client
│   ├── public/                     # Static HTML template and assets
│   │   └── index.html              # Filmio SEO & OpenGraph metadata
│   ├── src/
│   │   ├── assets/                 # SVGs, images, global icons
│   │   ├── components/             # Reusable UI component library
│   │   │   ├── cards/              # SmallMediaCard, LargeMediaCard, MediaListCard
│   │   │   ├── filter-panel/       # FiltersDropdown, SortDropdown
│   │   │   ├── movie/              # MoviesCategoryList
│   │   │   ├── sections/           # NavBar, HomeFooter, MoviesCategory, WatchEverywhere
│   │   │   ├── sliders/            # ReleaseSlider, AppSlider
│   │   │   └── UI/                 # buttonLike, buttonInfo, buttonPrev, paginationNav, searchBar
│   │   ├── composables/            # useAuth.js, useValidation.js (RegEx validation)
│   │   ├── pages/                  # Top-level view components
│   │   │   ├── HomePage.vue
│   │   │   ├── MediaListPage.vue
│   │   │   ├── MediaDetailsPage.vue
│   │   │   ├── AuthorizationLoginPage.vue
│   │   │   ├── AuthorizationRegistrationPage.vue
│   │   │   └── AuthorizationProfilePage.vue
│   │   ├── router/                 # Vue Router configurations & auth guards
│   │   ├── services/               # apiClient.js, authService.js, movieService.js
│   │   ├── stores/                 # Pinia stores (user.js, etc.)
│   │   ├── styles/                 # global.css (glassmorphism, scrollbars)
│   │   ├── App.vue                 # Root application component
│   │   └── main.js                 # Frontend application bootstrap
│   ├── package.json                # Frontend dependencies and build scripts
│   └── tailwind.config.js          # Filmio color tokens and styling extensions
│
├── package.json                    # Root scripts for running both services
└── README.md                       # Comprehensive project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:
- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- **MongoDB** (Local instance running on `mongodb://localhost:27017` or MongoDB Atlas URI)
- A free API key from [The Movie Database (TMDB)](https://www.themoviedb.org/documentation/api)

---

### Environment Configuration

Create a `.env` file in the `backend/` directory based on `.env.example`:

```bash
# In backend/.env
PORT=5001
MONGO_URI=mongodb://localhost:27017/filmio
JWT_SECRET=your_super_secret_jwt_key_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_here
TMDB_API_KEY=your_tmdb_bearer_token_here
ALLOWED_ORIGINS=http://localhost:8080,http://localhost:8084
```

---

### Installation & Running

#### Option A: Running from the Root (Concurrent)

1. **Install all dependencies** (root, backend, and frontend):
   ```bash
   npm run install:all
   ```

2. **Start backend and frontend concurrently**:
   ```bash
   npm run dev
   ```

#### Option B: Running Services Separately

1. **Backend Server:**
   ```bash
   cd backend
   npm install
   npm start
   # Server runs on http://localhost:5001
   ```

2. **Frontend Client:**
   ```bash
   cd frontend
   npm install
   npm run serve
   # App will open on http://localhost:8080
   ```

---

## 📡 API Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new user account | No |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token | No |
| `GET` | `/api/auth/profile` | Get current user's profile and favorites | **Yes** (Bearer Token) |
| `POST` | `/api/auth/upload` | Upload a custom profile avatar image | **Yes** (Bearer Token) |
| `GET` | `/api/movies/popular` | Fetch popular movies from TMDB proxy | No |
| `GET` | `/api/movies/top_rated` | Fetch top rated movies | No |
| `GET` | `/api/movies/now_playing`| Fetch newly released movies for slider | No |
| `GET` | `/api/movies/details/:id`| Fetch movie details, budget, and revenue | No |
| `POST` | `/api/users/favorites` | Add or toggle movie in user favorites | **Yes** (Bearer Token) |

---
