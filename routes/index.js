var express = require('express');
var router = express.Router();
const { ObjectId } = require('mongodb');

// Home page
router.get('/', function(req, res, next) {
    res.render('index', { title: 'DB Financial Services' });
});

// About Us
router.get('views/pages/aboutus', function(req, res, next) {
    res.render('aboutus', { title: 'About Us' });
});

// Contact
router.get('views/pages/contact', function(req, res, next) {
    res.render('contact', {
        title: 'Contact Us',
        successMessage: null,
        errorMessage: null
    });
});

// Submit Contact Form
router.post('views/pages/contact', async function(req, res, next) {
    try {
        const { name, recipient, subject, message } = req.body;

        // Validate required fields
        if (!name || !recipient || !subject || !message) {
            return res.status(400).render('contact', {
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
            return res.status(400).render('contact', {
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
            return res.status(400).render('contact', {
                title: 'Contact Us',
                successMessage: null,
                errorMessage: 'One or more fields exceed the allowed length.'
            });
        }

        // Temporary response until Gmail OAuth integration is completed
        return res.render('contact', {
            title: 'Contact Us',
            successMessage: 'Your contact form submission was received. Email sending is not enabled yet.',
            errorMessage: null
        });

    } catch (error) {
        next(error);
    }
});

// New Account page
router.get('views/pages/newaccount', function(req, res, next) {
    res.render('newaccount', { title: 'New Account' });
});

// Create Account
router.post('views/pages/newaccount', async function(req, res, next) {
    try {
        const account = {
            accountName: req.body.accountName,
            accountType: req.body.accountType,
            balance: Number(req.body.balance),
            createdAt: new Date()
        };

        await req.db.collection('accounts').insertOne(account);

        res.redirect('views/pages/viewaccount');
    } catch (error) {
        next(error);
    }
});

// View Accounts
router.get('views/pages/viewaccount', async function(req, res, next) {
    try {
        const accounts = await req.db.collection('accounts')
            .find({})
            .toArray();

        res.render('viewaccount', {
            title: 'View Accounts',
            accounts: accounts
        });
    } catch (error) {
        next(error);
    }
});

// Edit Account Page
router.get('views/pages/editaccount/:id', async function(req, res, next) {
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

        res.render('editaccount', {
            title: 'Edit Account',
            account: account
        });
    } catch (error) {
        next(error);
    }
});

// Update Account
router.post('views/pages/editaccount/:id', async function(req, res, next) {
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

        res.redirect('views/pages/viewaccount');
    } catch (error) {
        next(error);
    }
});

// Delete Account
router.post('views/pages/deleteaccount/:id', async function(req, res, next) {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).send('Invalid account ID');
        }

        await req.db.collection('accounts').deleteOne({
            _id: new ObjectId(req.params.id)
        });

        res.redirect('views/pages/viewaccount');
    } catch (error) {
        next(error);
    }
});

module.exports = router;
