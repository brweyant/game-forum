# Player Two Feedback

A forum where players post feedback on my two games, **FOOBAW!!** and **Gunstruction**.
Built with Node.js, Express, MySQL, EJS, CSS and JavaScript.

## Setup (about 5 minutes)

You need **Node.js** (v18 or newer) and **MySQL** (MySQL Workbench is fine) installed.

1. **Create the database.** Open MySQL Workbench, open `db/schema.sql`, and run it (lightning bolt button).
   Or from a terminal: `mysql -u root -p < db/schema.sql`
2. **Add your MySQL password.** Copy `.env.example` to a new file named `.env`, then set
   `DB_PASSWORD` to your MySQL root password.
3. **Install packages.** In a terminal in this folder: `npm install`
4. **Start the site:** `npm start`, then open **http://localhost:3000**

If you see "Database problem," MySQL isn't running, or the password in `.env` is wrong, or step 1 wasn't run.

## Pages

| # | Page | URL | Who can see it |
|---|------|-----|----------------|
| 1 | Home | `/` | Everyone |
| 2 | FOOBAW!! feedback | `/games/foobaw` | Everyone (READ) |
| 3 | Gunstruction feedback | `/games/gunstruction` | Everyone (READ) |
| 4 | About | `/about` | Everyone |
| 5 | Log in | `/login` | Everyone |
| 6 | Sign up | `/register` | Everyone |
| 7 | New Post | `/posts/new` | **Logged in only** (CREATE) |
| 8 | My Posts | `/my-posts` | **Logged in only** (UPDATE / DELETE) |
| 9 | Edit Post | `/posts/:id/edit` | **Logged in only**, and only your own posts (UPDATE / DELETE) |

## How the requirements are met

- **Database:** MySQL tables `users`, `games`, `posts` (`db/schema.sql`).
- **CSS:** `public/css/style.css` (retro arcade theme).
- **JavaScript:** `public/js/main.js` (delete confirmation, password match check, character counter, mobile menu, flash messages).
- **Login-only pages:** the `requireLogin` function in `server.js` protects every create/update/delete page *and* the form submissions behind them. Logged-out users get sent to the login page, even if they type the URL directly.
- **Shows the user's name:** a yellow badge in the menu bar shows the display name.
- **Stays logged in until the browser closes:** the session cookie has no expiration date, so the browser deletes it on close.
  *Note:* if Chrome or Edge has "Continue where you left off" turned on, the browser may restore the session after you reopen it. Turn that setting off if you demo this part.
- **Logout link:** "Log out" in the menu bar.
- **Passwords** are hashed with bcrypt, never stored as plain text.
- Users can only edit or delete **their own** posts.

## Video walkthrough script

1. **Logged out:** show Home and a game page. The menu has no New Post or My Posts links.
2. **Prove it's protected:** type `localhost:3000/posts/new` in the address bar. You get sent to Log in with "You must be logged in to do that." Do the same with `/my-posts`.
3. **Sign up** a new account. Your name appears in the yellow badge in the menu.
4. **CREATE:** click New Post, pick FOOBAW!!, give it a title, stars and text, then post it. It appears on the FOOBAW!! page.
5. Create a second post for Gunstruction.
6. **READ:** show both game pages and the "Latest feedback" list on Home.
7. **UPDATE:** go to My Posts, click Edit, change the title and rating, then save. Show that the change appears (with an "edited" tag).
8. **DELETE:** on My Posts, click Delete and confirm. The post is gone.
9. **Log out:** the New Post and My Posts links disappear. Try `/my-posts` again and you're redirected to Log in.
10. (Optional) Log back in, close the browser completely, reopen it, and go to `localhost:3000`. You're logged out.
