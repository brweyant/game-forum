# Player Two Feedback

A forum where players post feedback on my two games, **FOOBAW!!** and **Gunstruction**.
Built with Node.js, Express, MySQL, EJS, CSS and JavaScript.

- **FOOBAW!!**: a 2D side-scrolling football rhythm game where you play minigames to the beat of 8-bit marching band music.
- **Gunstruction**: a roguelike where your gun is built from five swappable parts, and new parts drop as you play through a run.

## Features

- Anyone can browse and read feedback for each game
- Sign up and log in with a username and password (passwords are hashed with bcryptjs)
- Logged-in users can **create**, **edit** and **delete** their own feedback posts, each with a 1-5 star rating
- Create, edit and delete pages are protected on the server, so logged-out users are redirected to the login page
- The logged-in user's name is shown in the menu bar, with a Log out link
- Users stay logged in until they close the browser or log out
- Retro arcade styling with a theme for each game

## Setup

You need **Node.js** (v18 or newer) and **MySQL** installed.

1. **Create the database.** Open `db/schema.sql` in MySQL Workbench and run it,
   or from a terminal: `mysql -u root -p < db/schema.sql`
2. **Add your MySQL password.** Copy `.env.example` to a new file named `.env`
   (it's not in the repo because it holds your password), then set
   `DB_PASSWORD` to your MySQL root password.
3. **Install packages:** `npm install`
4. **Start the site:** `npm start`, then open **http://localhost:3000**

### Troubleshooting

- **"Database problem" page:** MySQL isn't running, the password in `.env` is wrong, or `db/schema.sql` hasn't been run.
- **`PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` error:** make sure `allowPublicKeyRetrieval: true` is set in `db.js`.
- **`localhost refused to connect`:** the server isn't running. Run `npm start` and keep that terminal open.

## Pages

| Page | URL | Access |
|------|-----|--------|
| Home | `/` | Everyone |
| FOOBAW!! feedback | `/games/foobaw` | Everyone |
| Gunstruction feedback | `/games/gunstruction` | Everyone |
| About | `/about` | Everyone |
| Log in | `/login` | Everyone |
| Sign up | `/register` | Everyone |
| New Post | `/posts/new` | Logged in only |
| My Posts | `/my-posts` | Logged in only |
| Edit Post | `/posts/:id/edit` | Logged in only, own posts only |

## Project structure

```
game-forum/
├── server.js          # Express app: routes, login, sessions, CRUD
├── db.js              # MySQL connection pool
├── db/schema.sql      # Creates the database, tables and game data
├── views/             # EJS page templates (HTML)
│   └── partials/      # Shared header, footer and star rating
├── public/css/        # Stylesheet
└── public/js/         # Client-side JavaScript
```

## Database

| Table | What it stores |
|-------|----------------|
| `users` | Username, display name and hashed password |
| `games` | The two games and their descriptions |
| `posts` | Feedback posts: author, game, title, rating and text |