require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const database = require('./config/database')
const userModel = require('./models/user')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const app = express()
const PORT = process.env.PORT

app.set('view engine', 'ejs')
app.use(morgan('dev'))
app.use(express.urlencoded({ extended: true }))
app.use(express.static('public'))
app.use(express.json())

// Middleware to prevent caching of sensitive pages
const preventCache = (req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    next();
}

app.get('/', (req, res) => {
    res.render('register')
})
app.get('/register', (req, res) => {
    res.render('register')
})
app.get('/signin', (req, res) => {
    res.render('signin')
})

app.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body
        const hashedPassword = await bcrypt.hash(password, 10)
        await userModel.create({
            username,
            email,
            password: hashedPassword
        });
        res.render('signin')
    } catch (err) {
        res.send('Error in Registration')
    }
})

app.post('/signin', preventCache, async (req, res) => {
    const { email, password } = req.body
    const user = await userModel.findOne({ email: email })
    try {
        if (!user) {
            return res.send('User no found')
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if (isMatch) {
            const token = jwt.sign(
                { userId: user._id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: '1d' }
            );
            res.cookie("token", token, { httpOnly: true })
            res.render('home')
        } else {
            res.render('signin')
        }

    } catch (err) {
        res.send('Error in sign in')
    }
});

app.get('/logout', (req, res) => {
    res.clearCookie("token");
    res.redirect('/signin');
})

app.listen(`${PORT}`, () => {
    console.log('The server is runnong in http://localhost:3000/');

})
