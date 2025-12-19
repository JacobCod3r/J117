const express = require('express');
const path = require('path');
const session = require('express-session');
const forumRouter = require('./routes/forumRouter');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: 'FracturedRunes_Forum_SecretKey',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60
    }
}));

app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

app.use('/', forumRouter);

app.use((req, res, next) => {
    res.status(404).render('pages/404');
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('pages/500');
});

module.exports = app;
