var express = require('express');
var router = express.Router();
const bcrypt = require('bcryptjs');

// Registration page
router.get('/register', function(req, res) {
    res.render('pages/register', {
        title: 'Register',
        errorMessage: null,
        successMessage: null
    });
});

// Register new user
router.post('/register', async function(req, res, next) {
    try {
        const { name, email, password } = req.body;

        if (!name?.trim() || !email?.trim() || !password) {
            return res.status(400).render('pages/register', {
                title: 'Register',
                errorMessage: 'Please complete all fields.',
                successMessage: null
            });
        }

        if (password.length < 8) {
            return res.status(400).render('pages/register', {
                title: 'Register',
                errorMessage: 'Password must be at least 8 characters.',
                successMessage: null
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await req.db.collection('users').findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).render('pages/register', {
                title: 'Register',
                errorMessage: 'An account with this email already exists.',
                successMessage: null
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await req.db.collection('users').insertOne({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            createdAt: new Date()
        });

        res.redirect('/users/login');

    } catch (error) {
        next(error);
    }
});

// Login page
router.get('/login', function(req, res) {
    res.render('pages/login', {
        title: 'Login',
        errorMessage: null
    });
});

// Login existing user
router.post('/login', async function(req, res, next) {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).render('pages/login', {
                title: 'Login',
                errorMessage: 'Please enter your email and password.'
            });
        }

        const user = await req.db.collection('users').findOne({
            email: email
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).render('pages/login', {
                title: 'Login',
                errorMessage: 'Invalid email or password.'
            });
        }

        req.session.userId = user._id.toString();
        req.session.userName = user.name;

        res.redirect('/');

    } catch (error) {
        next(error);
    }
});

// Logout
router.get('/logout', function(req, res, next) {
    req.session.destroy(function(error) {
        if (error) {
            return next(error);
        }

        res.clearCookie('connect.sid');
        res.redirect('/users/login');
    });
});

module.exports = router;
