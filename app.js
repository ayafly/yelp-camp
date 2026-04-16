if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}


const express = require('express');
const ejsMate = require('ejs-mate');
const ExpressError = require('./unilts/ExpressError');
const app = express();
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
// const cities = require('./cities');
// const { places, descriptors } = require('./seedHelpers');
const methodOverride = require('method-override');
const campgroundRouters = require('./routes/campgrounds')
const reviewRouters = require('./routes/reviews')
const userRouters = require('./routes/users');
const MongoStore = require('connect-mongo').default;
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
// const { name } = require('ejs');

app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(mongoSanitize({
    replaceWith: '_',
}));

const secret = process.env.SECRET || 'mysecret';

const dbUrl = 'mongodb://localhost:27017/yelp-camp';
const store = MongoStore.create({
    mongoUrl: dbUrl,
    ctypto:{
        secret: secret
    },
    touchAfter: 24 * 60 * 60
});
store.on('error', function (e) {
    console.log('Session Store Error', e);
});


const sessionConfig = {
    store,
    name: 'session',
    secret: secret,
    resave: false,
    saveUnintialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        // secure:true,
        httpOnly: true,
    }
}

app.use(session(sessionConfig));
app.use(passport.initialize());
app.use(passport.session());
// ログインのための設定
//passport  LocalStrategyは、ユーザーモデルのauthenticateメソッドを使用して、ユーザーの認証を行います。
passport.use(new LocalStrategy(User.authenticate()));
// passport.serializeUserは、ユーザーのIDをセッションに保存するための関数です。これにより、ユーザーがログインしている状態を維持できます。
// passport.deserializeUserは、セッションからユーザーのIDを取得し、そのIDに基づいてユーザーをデータベースから検索するための関数です。これにより、リクエストごとにユーザー情報を利用できるようになります。
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use(flash());
app.use(helmet());

const scriptSrcUrls = [
    'https://api.mapbox.com',
    'https://cdn.jsdelivr.net',
    "https://cdn.maptiler.com",
    "https://api.maptiler.com",
];
const styleSrcUrls = [
    'https://api.mapbox.com',
    'https://cdn.jsdelivr.net',
    "https://cdn.maptiler.com",
   "https://cdn.jsdelivr.net"
];
const connectSrcUrls = [
    'https://api.mapbox.com',
    'https://*.tiles.mapbox.com',
    'https://events.mapbox.com',
    "https://api.maptiler.com",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com",

];
const fontSrcUrls = [];
const imgSrcUrls = [
    `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`,
    'https://images.unsplash.com',
    "https://api.maptiler.com",
];

app.use(helmet.contentSecurityPolicy({
    directives: {
        defaultSrc: [],
        connectSrc: ["'self'", ...connectSrcUrls],
        scriptSrc: ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
        styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
        workerSrc: ["'self'", "blob:"],
        childSrc: ["blob:"],
        objectSrc: [],
        imgSrc: ["'self'", 'blob:', 'data:', ...imgSrcUrls],
        fontSrc: ["'self'", ...fontSrcUrls]
    }
}));       
  

app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});
app.get('/', (req, res) => {
    res.render('home');
});

app.use('/', userRouters);
app.use('/campgrounds', campgroundRouters);
app.use('/campgrounds/:id/reviews', reviewRouters);


mongoose.connect(dbUrl, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false,
    useCreateIndex: true,
})
    .then(() => {
        console.log('Mongo Connection Open');
    })
    .catch(err => {
        console.log('Mongo Connection Error');
        console.log(err);
    });


// const seedDB = async () => {
//     await Campground.deleteMany({});
//     const c1 = new Campground({ title: 'Salmon Creek', price: 100, description: 'Beautiful creek with lots of salmon.', location: 'California' });
// };

app.all('/{*any}', (req, res, next) => {
    next(new ExpressError('ページが見つかりませんでした！！', 404));
});


app.use((err, req, res, next) => {
    // res.send('問題が起きました！！！！');
    const { statusCode = 500 } = err;

    if (!err.message) { err.message = '問題が起きました！！！！'; }
    console.log(err);
    res.status(statusCode).render('error', { err });
});


app.listen(3000, () => {
    console.log('Serving on port 3000');
});