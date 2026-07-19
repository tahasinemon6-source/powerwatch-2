'use strict';

/**
 * PowerWatch – app.js
 * Express application factory. Registers all middleware, view engine, and routes.
 */

const express        = require('express');
const session        = require('express-session');
const MongoStore     = require('connect-mongo');
const flash          = require('connect-flash');
const helmet         = require('helmet');
const morgan         = require('morgan');
const methodOverride = require('method-override');
const ejsLayouts     = require('express-ejs-layouts');
const path           = require('path');
const rateLimit      = require('express-rate-limit');

const routes = require('./routes/index');

const app = express();

// ─── Security ────────────────────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          'cdn.jsdelivr.net',
          'cdnjs.cloudflare.com',
          'cdn.jsdelivr.net',
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'cdn.jsdelivr.net',
          'fonts.googleapis.com',
          'cdnjs.cloudflare.com',
        ],
        fontSrc: ["'self'", 'fonts.gstatic.com', 'cdn.jsdelivr.net'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
      },
    },
  })
);

// ─── Rate Limiting ───────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// ─── Logging ─────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ─── View Engine ─────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(ejsLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.json({ limit: '10mb' }));

// ─── Method Override (for PUT/DELETE in HTML forms) ──────────────────────────
app.use(methodOverride('_method'));

// ─── Static Files ────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Session ─────────────────────────────────────────────────────────────────
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'powerwatch_dev_secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: 'sessions',
      ttl: 24 * 60 * 60, // 1 day
    }),
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      sameSite: 'lax',
    },
  })
);

// ─── Flash Messages ──────────────────────────────────────────────────────────
app.use(flash());

// ─── Global Template Variables ───────────────────────────────────────────────
app.use((req, res, next) => {
  res.locals.success_msg  = req.flash('success_msg');
  res.locals.error_msg    = req.flash('error_msg');
  res.locals.error        = req.flash('error');
  res.locals.currentUser  = req.session.user || null;
  res.locals.appName      = process.env.APP_NAME || 'PowerWatch';
  res.locals.currentPath  = req.path;
  res.locals.loadCharts   = false;

  // ── Template Helper: Priority Badge ─────────────────────────────────────
  res.locals.getPriorityBadge = (priority) => {
    const map = {
      'Critical': '<span class="badge-priority badge-critical">Critical</span>',
      'High':     '<span class="badge-priority badge-high">High</span>',
      'Medium':   '<span class="badge-priority badge-medium">Medium</span>',
      'Low':      '<span class="badge-priority badge-low">Low</span>',
    };
    return map[priority] || `<span class="badge bg-secondary">${priority}</span>`;
  };

  // ── Template Helper: Status Badge ────────────────────────────────────────
  res.locals.getStatusBadge = (status) => {
    const map = {
      'Reported':             '<span class="badge-status badge-reported">Reported</span>',
      'Technician_Assigned':  '<span class="badge-status badge-assigned">Assigned</span>',
      'Repair_Started':       '<span class="badge-status badge-repair">Repair Started</span>',
      'Power_Restored':       '<span class="badge-status badge-restored">Restored</span>',
    };
    return map[status] || `<span class="badge bg-secondary">${status}</span>`;
  };

  // ── Template Helper: Availability Badge ──────────────────────────────────
  res.locals.getAvailBadge = (avail) => {
    const map = {
      'Available': '<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-circle-fill me-1" style="font-size:0.5rem"></i>Available</span>',
      'Busy':      '<span class="badge bg-warning-subtle text-warning border border-warning-subtle"><i class="bi bi-circle-fill me-1" style="font-size:0.5rem"></i>Busy</span>',
      'Off Duty':  '<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle"><i class="bi bi-circle-fill me-1" style="font-size:0.5rem"></i>Off Duty</span>',
    };
    return map[avail] || `<span class="badge bg-secondary">${avail}</span>`;
  };

  // ── Template Helper: Format Date ─────────────────────────────────────────
  res.locals.formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    });
  };

  next();
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/', routes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('error', {
    layout: false,
    title: '404 – Page Not Found',
    code: 404,
    message: 'The page you are looking for does not exist.',
  });
});

// ─── Global Error Handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('🔴 Error:', err.stack || err.message);
  const statusCode = err.status || 500;
  res.status(statusCode).render('error', {
    layout: false,
    title: `${statusCode} – Server Error`,
    code: statusCode,
    message: process.env.NODE_ENV === 'production'
      ? 'Something went wrong. Please try again later.'
      : err.message,
  });
});

module.exports = app;
