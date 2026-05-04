const router = require('express').Router();
const sequelize = require('../config/connection');
const { Post, User, Comment} = require('../models');

// on home page, find all posts
router.get('/', (req, res) => {
      Post.findAll({
          attributes: [
              'id',
              'title',
              'content',
              'created_at'
          ],
          include: [{
                  model: Comment,
                  attributes: ['id', 'comment_text', 'post_id', 'user_id', 'created_at'],
                  include: {
                      model: User,
                      attributes: ['username']
                  }
              },
              {
                  model: User,
                  attributes: ['username']
              }
          ]
      })
      .then(dbPostData => {
        const posts = dbPostData.map(post => post.get({ plain: true }));
        res.render('homepage', { posts, loggedIn: req.session.loggedIn });
        console.log('-------------------------------');
        console.log(posts);
    })
    .catch(err => {
        console.log(err);
        res.status(500).json(err);
    });
});

router.get('/login', (req, res) => {
  if (req.session.loggedIn) {
      res.redirect('/');
      return;
  }
  res.render('login');
});

// same as our login page, except signup counts as a login
router.get('/signup', (req, res) => {
  res.render('signup');
});

router.get('/post/:id', (req, res) => {
  const postId = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(postId)) {
    res.status(400).json({ message: 'Invalid post id' });
    return;
  }

  Post.findOne({
    where: {
      id: postId
  },
  attributes: [
      'id',
      'content',
      'title',
      'created_at'
  ],
  include: [{
          model: Comment,
          attributes: ['id', 'comment_text', 'post_id', 'user_id', 'created_at'],
          include: {
              model: User,
              attributes: ['username']
          }
      },
      {
          model: User,
          attributes: ['username']
      }
  ]
})
.then(dbPostData => {
  if (!dbPostData) {
      res.status(404).json({ message: 'No post found with this id' });
      return;
  }
  const post = dbPostData.get({ plain: true });
  console.log(post);
  res.render('single-post', { post, loggedIn: req.session.loggedIn });
  })
    .catch(err => {
  console.log(err);
  res.status(500).json(err);
  });
});

module.exports = router;
