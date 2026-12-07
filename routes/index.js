
var express = require('express');
var router = express.Router();
const { ObjectId } = require('mongodb');

// Authentication middleware
function requireLogin(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }

    res.redirect('/users/login');
}

// Home page - Public
router.get('/', function(req, res, next) {
    res.render('pages/index', {
        title: 'DB Financial Services'
    });
});

// About Us - Public
router.get('/aboutus', function(req, res, next) {
    res.render('pages/aboutus', {
        title: 'About Us'
    });
});

// Only these routes require authentication
router.use(
    ['/contact', '/newaccount', '/viewaccount', '/editaccount'],
    requireLogin
);

// Contact - Protected
router.get('/contact', function(req, res, next) {
    res.render('pages/contact', {
        title: 'Contact Us',
        successMessage: null,
        errorMessage: null
    });
});

// Submit Contact Form - Protected
router.post('/contact', async function(req, res, next) {
    try {
        const { name, recipient, subject, message } = req.body;

        // Validate required fields
        if (
            !name?.trim() ||
            !recipient ||
            !subject?.trim() ||
            !message?.trim()
        ) {
            return res.status(400).render('pages/contact', {
                title: 'Contact Us',
                successMessage: null,
                errorMessage: 'Please complete all fields.'
            });
        }

        // Validate recipient
        const allowedRecipients = {
            darius: 'darius.dogaru@ontariotechu.net',
            benjamin: 'benjamin.hedington@ontariotechu.net'
        };

        if (!Object.prototype.hasOwnProperty.call(allowedRecipients, recipient)) {
            return res.status(400).render('pages/contact', {
                title: 'Contact Us',
                successMessage: null,
                errorMessage: 'Invalid recipient selected.'
            });
        }

        // Validate field lengths
        if (
            name.trim().length > 100 ||
            subject.trim().length > 150 ||
            message.trim().length > 5000
        ) {
            return res.status(400).render('pages/contact', {
                title: 'Contact Us',
                successMessage: null,
                errorMessage: 'One or more fields exceed the allowed length.'
            });
        }

        // Temporary response until Gmail integration is completed
        return res.render('pages/contact', {
            title: 'Contact Us',
            successMessage: 'Your contact form submission was received. Email sending is not enabled yet.',
            errorMessage: null
        });

    } catch (error) {
        next(error);
    }
});

// New Account page - Protected
router.get('/newaccount', function(req, res, next) {
    res.render('pages/newaccount', {
        title: 'New Account'
    });
});

// Create Account - Protected
router.post('/newaccount', async function(req, res, next) {
    try {
        const account = {
            accountName: req.body.accountName,
            accountType: req.body.accountType,
            balance: Number(req.body.balance),
            createdAt: new Date()
        };

        await req.db.collection('accounts').insertOne(account);

        res.redirect('/viewaccount');
    } catch (error) {
        next(error);
    }
});

// View Accounts - Protected
router.get('/viewaccount', async function(req, res, next) {
    try {
        const accounts = await req.db.collection('accounts')
            .find({})
            .toArray();

        res.render('pages/viewaccount', {
            title: 'View Accounts',
            accounts: accounts
        });
    } catch (error) {
        next(error);
    }
});

// Edit Account Page - Protected
router.get('/editaccount/:id', async function(req, res, next) {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).send('Invalid account ID');
        }

        const account = await req.db.collection('accounts').findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!account) {
            return res.status(404).send('Account not found');
        }

        res.render('pages/editaccount', {
            title: 'Edit Account',
            account: account
        });
    } catch (error) {
        next(error);
    }
});

// Update Account - Protected
router.post('/editaccount/:id', async function(req, res, next) {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).send('Invalid account ID');
        }

        const updatedAccount = {
            accountName: req.body.accountName,
            accountType: req.body.accountType,
            balance: Number(req.body.balance)
        };

        await req.db.collection('accounts').updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updatedAccount }
        );

        res.redirect('/viewaccount');
    } catch (error) {
        next(error);
    }
});

// Delete Account - Protected
router.post('/deleteaccount/:id', async function(req, res, next) {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).send('Invalid account ID');
        }

        await req.db.collection('accounts').deleteOne({
            _id: new ObjectId(req.params.id)
        });

        res.redirect('/viewaccount');
    } catch (error) {
        next(error);
    }
});

module.exports = router;
