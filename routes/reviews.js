const express = require('express');
const router = express.Router({ mergeParams: true });
const catchAsync = require('../unilts/catchAsync');
const { validateReview, isloggedIn, isReviewAuthor } = require('../middleware');
const reviews = require('../controllers/reviews');

router.post('/', isloggedIn, validateReview, catchAsync(reviews.createReview));
router.delete('/:reviewId', isloggedIn, isReviewAuthor, catchAsync(reviews.deleteReview));
module.exports = router;