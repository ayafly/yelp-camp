const express = require('express');
const router = express.Router();
const catchAsync = require('../unilts/catchAsync');
const { isloggedIn, isAuthor, validateCampground } = require('../middleware');
const campgrounds = require('../controllers/campgrounds');
const multer = require('multer');
const { storage } = require('../cloudinary');
const upload = multer({ storage });

router.route('/')
    .get(catchAsync(campgrounds.index))
    .post(isloggedIn, upload.array('images'), validateCampground, catchAsync(campgrounds.createCampground));


router.get('/new', isloggedIn, campgrounds.renderNewForm);

router.route('/:id')
    .get(catchAsync(campgrounds.showCampground))
    .put(isloggedIn, isAuthor, upload.array('images'), validateCampground, catchAsync(campgrounds.updateCampground))
    .delete(isloggedIn, isAuthor, catchAsync(campgrounds.deleteCampground));
router.get('/:id/edit', isloggedIn, isAuthor, catchAsync(campgrounds.renderEditForm));
module.exports = router;