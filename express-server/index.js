require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const passport = require('passport');
const mongoose = require('mongoose');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const config = require('./config/database');

mongoose.connect(config.database);
mongoose.connection.on('connected', () => console.log('Connected to database ' + config.database));
mongoose.connection.on('error', (err) => console.log('Database error: ' + err));

const app = express();
const port = 3000;

// CORS must come before helmet so preflight OPTIONS requests aren't blocked
app.use(cors({ origin: ['http://localhost:4200', 'http://localhost:3000'] }));

// Security headers
app.use(helmet());

// Body size limit — prevent large payload attacks
app.use(bodyParser.json({ limit: '10kb' }));

// Strip $ and . from req.body / req.query / req.params — blocks NoSQL injection
app.use(mongoSanitize());

app.use(express.static(path.join(__dirname, 'public')));
app.use(passport.initialize());
require('./config/passport')(passport);

// Rate limiter for login/register — max 20 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, msg: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Separate looser limiter for forgot-password — max 10 per hour per IP
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, msg: 'Too many reset attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/users/authenticate', authLimiter);
app.use('/users/register', authLimiter);
app.use('/users/forgot-password', forgotPasswordLimiter);

app.use('/users', require('./routes/users'));
app.use('/contacts', require('./routes/contacts'));
app.use('/notes', require('./routes/notes'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(port, () => console.log('Server started on port ' + port));
