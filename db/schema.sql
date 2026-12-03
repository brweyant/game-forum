-- Game Feedback Forum database
-- Run this once in MySQL Workbench or with:  mysql -u root -p < db/schema.sql

DROP DATABASE IF EXISTS game_forum;
CREATE DATABASE game_forum;
USE game_forum;

-- People who can log in
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(30)  NOT NULL UNIQUE,
  display_name  VARCHAR(50)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- The two games people can give feedback on
CREATE TABLE games (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  slug        VARCHAR(50)  NOT NULL UNIQUE,
  title       VARCHAR(100) NOT NULL,
  tagline     VARCHAR(200) NOT NULL,
  description TEXT         NOT NULL,
  genre       VARCHAR(100) NOT NULL,
  accent      VARCHAR(20)  NOT NULL
);

-- Feedback posts (the data the CRUD operations work on)
CREATE TABLE posts (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT          NOT NULL,
  game_id    INT          NOT NULL,
  title      VARCHAR(120) NOT NULL,
  rating     TINYINT      NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body       TEXT         NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

INSERT INTO games (slug, title, tagline, description, genre, accent) VALUES
('foobaw', 'FOOBAW!!',
 'Hit the beat. Hit the field.',
 'FOOBAW!! is a 2D side-scrolling football rhythm game. March down the field through a series of minigames, each played to the beat of 8-bit marching band music. Nail your timing to break tackles, catch passes and score touchdowns.',
 '2D Side-Scroller / Rhythm', 'foobaw'),
('gunstruction', 'Gunstruction',
 'Five parts. Endless guns.',
 'Gunstruction is a roguelike where your gun is built from five swappable parts. Enemies drop new parts as you fight through a run, and each one you slot in changes how your gun works. Build something powerful, or something weird.',
 'Roguelike Shooter', 'gunstruction');
