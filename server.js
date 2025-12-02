// server.js
var express = require('express');
var passport = require('passport');
var Strategy = require('passport-local').Strategy;   // <-- line 3 per slide
var db = require('./db');

// -------- Passport Local Strategy (username + password) --------
passport.use(new Strategy(
  function (username, password, cb) {                 // <-- line ~13 per slide
    db.users.findByUsername(username, function (err, user) {
      if (err)   { return cb(err); }
      if (!user) { return cb(null, false); }
      if (user.password !== password) { return cb(null, false); }
      return cb(null, user);
    });
  }
));

// -------- Session persistence (serialize/deserialize) --------
passport.serializeUser(function (user, cb) {
  cb(null, user.id);
});

passport.deserializeUser(function (id, cb) {
  db.users.findById(id, function (err, user) {
    if (err) { return cb(err); }
    cb(null, user);
  });
});

// -------- Express app + middleware --------
var app = express();

app.set('views', __dirname + '/views');
app.set('view engine', 'ejs');

app.use(require('morgan')('combined'));
app.use(require('body-parser').urlencoded({ extended: true }));
app.use(require('express-session')({
  secret: 'keyboard cat',
  resave: false,
  saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

// -------- Routes (match slide order) --------
app.get('/', function (req, res) {
  res.render('home', { user: req.user });
});

app.get('/home', function (req, res) {
  res.render('home', { user: req.user });
});

app.get('/login', function (req, res) {
  res.render('login');
});

app.post('/login',
  passport.authenticate('local', { failureRedirect: '/login' }),
  function (req, res) {
    res.redirect('/');
  }
);

app.get('/logout', function (req, res) {
  req.logout();
  res.redirect('/');
});


app.listen(3000, () => console.log('Listening on http://localhost:3000'));
