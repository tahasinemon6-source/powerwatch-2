# PowerWatch – Emergency Power Outage Tracker

PowerWatch is a comprehensive, production-ready full-stack web application designed for electricity providers to monitor, manage, and report emergency power outages. It features a modern, responsive UI built with Bootstrap 5 and vanilla JavaScript, backed by a robust Node.js/Express server and MongoDB Atlas database.

This project follows the strict MVC (Model-View-Controller) architecture and is ideal for a Final Year CSE Web Database Project.

## ✨ Features

### User Roles & Authentication
- **Secure Authentication**: Express Session with connect-mongo for persistent sessions. Passwords hashed via bcrypt.
- **Admin Role**: Full system access. Manage users, technicians, outages, and view analytics. Can delete records.
- **Operator Role**: Can report outages, update status, assign technicians, and view statistics.

### Outage Management
- **Full CRUD Operations**: Create, Read, Update, and Delete (Admin only) outage reports.
- **Status Workflow**: Tracks lifecycle: `Reported` → `Technician Assigned` → `Repair Started` → `Power Restored`.
- **Auto Timestamps**: Automatically logs `actualRestoreTime` when status reaches `Power Restored`.
- **Search, Filter, Sort & Pagination**: Server-side processing for efficient data handling.
- **CSV Export**: Download outage records as a CSV file.

### Technician Management
- **Availability Tracking**: Automatically updates when assigned to an outage (`Available` ↔ `Busy`).
- **Job Counting**: Tracks active assigned jobs per technician.

### Dashboard & Analytics
- **Live Dashboard**: Stat cards, recent outages, and activity timeline.
- **Chart.js Integration**: Interactive visual analytics (Pie chart by cause, Bar chart by area, Line chart trend).
- **Auto-Refresh**: Dashboard automatically refreshes data every 30 seconds.

### UI / UX
- **Modern Design**: Glassmorphism hints, soft shadows, rounded cards, and vibrant color badges.
- **Dark Mode**: Fully supported responsive dark theme with toggle.
- **Notifications**: Toast alerts for success/error actions and system notifications on key events.

## 🛠 Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Bootstrap 5, Chart.js, Bootstrap Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas, Mongoose ODM
- **Template Engine**: EJS, express-ejs-layouts
- **Security**: Helmet, bcryptjs, express-validator, express-rate-limit

## 📂 Project Structure (MVC)

```text
├── config/             # DB & passport/auth configuration
├── controllers/        # Application logic (auth, dashboard, outages, etc.)
├── middleware/         # Custom middleware (auth guards, validators, error handler)
├── models/             # Mongoose schemas (User, Outage, Technician, Notification)
├── public/             # Static assets (CSS, JS, Images)
├── routes/             # Express routes (web and REST API)
├── utils/              # Helper functions (CSV export, notifications, seeder)
├── views/              # EJS templates (layouts, partials, pages)
├── app.js              # Express app factory & middleware setup
├── server.js           # Server entry point
└── package.json        # Dependencies
```

## 🚀 Installation & Setup

1. **Clone the repository** (or download the source code).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   - Rename `.env.example` to `.env`.
   - Add your MongoDB Atlas connection string and a session secret:
     ```env
     PORT=3000
     NODE_ENV=development
     MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/powerwatch
     SESSION_SECRET=your_super_secret_key
     ```
4. **Seed the Database**:
   - Run the seeder to create the default Admin account and sample data:
     ```bash
     npm run seed
     ```
   - **Default Admin Credentials**:
     - Username: `admin`
     - Password: `admin123`
5. **Start the Application**:
   ```bash
   npm run dev    # For development (nodemon)
   npm start      # For production
   ```
6. **Access the App**: Open your browser and navigate to `http://localhost:3000`.

## ☁️ Deployment to Render

1. Push your code to a GitHub repository.
2. Go to [Render](https://render.com/) and create a new **Web Service**.
3. Connect your GitHub repository.
4. Render will automatically detect Node.js.
5. Set the **Build Command** to `npm install`.
6. Set the **Start Command** to `npm start`.
7. Go to the **Environment** tab and add the necessary environment variables:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: *Your Atlas URI*
   - `SESSION_SECRET`: *A secure random string*
8. Click **Deploy**. The `render.yaml` blueprint is also included for infrastructure as code deployment.

## 📝 REST API Endpoints

The application also exposes secure REST API endpoints under `/api/...` for programmatic access (requires session auth).
- `GET /api/outages`
- `GET /api/technicians`
- `GET /api/stats/overview`
- (See `routes/api.js` for full list)

## 🔮 Future Improvements
- SMS/Email notifications via Twilio/SendGrid.
- Real-time WebSockets (Socket.io) instead of 30-sec polling.
- Live map integration (Google Maps/Mapbox) to visualize outage areas.

---
*Developed for Final Year CSE Web Database Project.*
