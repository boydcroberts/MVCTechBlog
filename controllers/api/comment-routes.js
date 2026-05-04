const router = require('express').Router();
const { Comment } = require('../../models');
const sequelize = require('../../config/connection');
const withAuth = require('../../utils/auth');

router.get('/', (req, res) => {
    Comment.findAll({})
        .then(dbCommentData => res.json(dbCommentData))
        .catch(err => {
            console.log(err);
            res.status(500).json(err);
        })
});

router.get('/:id', (req, res) => {
    Comment.findAll({
            where: {
                id: req.params.id
            }
        })
        .then(dbCommentData => res.json(dbCommentData))
        .catch(err => {
            console.log(err);
            res.status(500).json(err);
        })
});

router.post('/', withAuth, (req, res) => {
    if (req.session) {
        // Builds a new comment model instance and saves it
        Comment.create({
                comment_text: req.body.comment_text,
                post_id: req.body.post_id,
                user_id: req.session.user_id,
            })
            .then(dbCommentData => res.json(dbCommentData))
            .catch(err => {
                console.log(err);
                res.status(400).json(err);
            })
    }
});

// If a user wants to update a comment, they must be logged in
router.put('/:id', withAuth, (req, res) => {
    const commentId = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(commentId)) {
        res.status(400).json({ message: 'Invalid comment id' });
        return;
    }

    Comment.update({
        comment_text: req.body.comment_text
    }, {
        where: {
            id: commentId,
            user_id: req.session.user_id
        }
    }).then(dbCommentData => {
        if (!dbCommentData) {
            res.status(404).json({ message: 'No comment found with this id' });
            return;
        }
        res.json(dbCommentData);
    }).catch(err => {
        console.log(err);
        res.status(500).json(err);
    });
});

router.delete('/:id', withAuth, (req, res) => {
    const commentId = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(commentId)) {
        res.status(400).json({ message: 'Invalid comment id' });
        return;
    }

    Comment.destroy({
        where: {
            id: commentId,
            user_id: req.session.user_id
        }
    }).then(dbCommentData => {
        if (!dbCommentData) {
            res.status(404).json({ message: 'No comment found with this id' });
            return;
        }
        res.json(dbCommentData);
    }).catch(err => {
        console.log(err);
        res.status(500).json(err);
    });
});

module.exports = router;
