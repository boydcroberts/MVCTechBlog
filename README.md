# MVC Tech Blog

Full-stack CMS-style tech blog where developers publish posts and comment on each other's work — built with the MVC paradigm using Express, Handlebars, Sequelize, and MySQL.

![Express](https://img.shields.io/badge/Express-000?style=flat&logo=express&logoColor=white)
![Handlebars](https://img.shields.io/badge/Handlebars-f0772b?style=flat&logo=handlebarsdotjs&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-52B0E7?style=flat&logo=sequelize&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)

---

## About

A WordPress-inspired blogging platform for the developer community. Users sign up, create posts about technology topics, and engage through comments. The application follows the Model-View-Controller architecture with Sequelize ORM, Handlebars templating, session-based authentication, and bcrypt password hashing.

## Features

- User registration and login with bcrypt-hashed passwords
- Session-based authentication with express-session
- Create, read, update, and delete blog posts
- Comment on other developers' posts
- Dashboard for managing your own content
- Server-side rendering with Handlebars
- Sequelize ORM with MySQL for data persistence
- Auto-logout after idle timeout

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Server | Express.js |
| Views | express-handlebars |
| ORM | Sequelize |
| Database | MySQL2 |
| Auth | bcrypt, express-session |
| Session Store | connect-session-sequelize |
| Config | dotenv |
| Dev | Nodemon |

## Getting Started

### Prerequisites

- Node.js >= 14
- MySQL installed and running
- npm

### Installation

```bash
git clone https://github.com/coleyrockin/MVCTechBlog.git
cd MVCTechBlog
npm install
```

### Environment

Create a `.env` file in the root:

```
DB_NAME=tech_blog_db
DB_USER=root
DB_PW=your_password
```

### Database Setup

```bash
mysql -u root -p < db/schema.sql
npm run seeds
```

### Run

```bash
npm start
```

Visit `http://localhost:3001` in your browser.

## Project Structure

```
├── config/            # Database connection
├── controllers/       # Route handlers (MVC controllers)
├── db/                # Schema and seed SQL
├── models/            # Sequelize models (User, Post, Comment)
├── public/            # Static assets (CSS, JS)
├── seeds/             # Seed scripts
├── utils/             # Auth middleware and helpers
├── views/             # Handlebars templates and layouts
├── server.js          # Entry point
└── package.json
```

---

Built by [Boyd Roberts](https://github.com/coleyrockin)
