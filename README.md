# Veritas Resolve - College Complaint Management Portal (MERN Stack)

Veritas Resolve is a clean, modular, and responsive College Complaint Management Portal built using the MERN Stack (MongoDB, Express, React, Node.js). It is designed specifically as a university final-year project, prioritizing clean code, direct readability, and a premium "old money" academic visual aesthetic using glassmorphic UI cards and panels.

---

## 🏛️ Project Architecture

The project is structured into two main components:
- `server/`: Backend service built using **Express** and **Mongoose** following a clean **MVC** (Model-View-Controller) pattern.
- `client/`: Frontend application built using **Vite + React** with structured services, pages, and components.

---

## 🎨 Design System: Old Money & Glassmorphism
The frontend uses a custom, professional styling scheme built in vanilla CSS (without Tailwind) to keep dependencies clean:
- **Palette**: Sophisticated Deep Navy Blue (`#1A2F4C`), Cream/Ivory backgrounds (`#FAF9F6`), Vintage Gold/Champagne accents (`#C5A880`), Forest Green for success (`#2C5E43`), and Crimson Red for alerts/urgency (`#800020`).
- **Glassmorphism**: Cards and panels feature backdrop blurring (`backdrop-filter: blur(12px)`), translucent white layers, thin champagne borders, and soft shadows to give a state-of-the-art visual appearance.

---

## 🛠️ Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v16+) and [MongoDB](https://www.mongodb.com/) installed and running on your local machine.

---

### 1. Backend Server Setup
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. The server uses environment variables defined in the `.env` file:
   - `PORT=5000` (port the backend runs on)
   - `MONGO_URI=mongodb://127.0.0.1:27017/college-complaint` (local MongoDB connection string)
   - `JWT_SECRET=collegecomplaintsecret987` (secret key for signing auth tokens)
4. Start the server:
   ```bash
   npm start
   ```
   *(Note: The server will automatically connect to MongoDB and seed a default admin account if the collection is empty).*

---

### 2. Frontend Client Setup
1. Navigate to the client folder:
   ```bash
   cd client
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL (usually `http://localhost:5173`) in your web browser.

---

## 🔑 Default Accounts (For Testing)

### Student Account
- Create a student account by clicking **Register** on the navigation bar, selecting a department, and completing the registration.

### Admin Account
- **Email**: `admin@college.com`
- **Password**: `admin123`
*(Pre-seeded automatically when the backend server launches for the first time).*

---

## 📋 Features Checklist

### Student Features
- **Register & Login**: Custom forms, secure JWT sessions, automatic navigation guards.
- **Lodge Complaint**: Submissions support Title, Description, Department, Category, Priority, Image Upload (local Multer storage), and an **Anonymous Option**.
- **Interactive Dashboard**: Search complaints, filter by department/category/status/priority, and vote for common issues.
- **Vote System**: Each student can vote only once per complaint to report they are also affected (increasing the "Students Affected" count). Students can also retract their vote.
- **Timeline Tracking**: View the history of status transitions (e.g. Pending ➔ In Progress ➔ Resolved) with date stamps and admin remarks.
- **Student Profile**: View statistics (Total Submitted, Total Votes Given) and modify details.

### Admin Features
- **Interactive Overview**: Visual dashboard displays Total, Pending, Resolved, and Urgent counts alongside a highlighted card for the **Most Voted Complaint** (highest priority bottleneck).
- **Audit Registry**: Filter, search, and audit all complaints.
- **Inline Operations**: Change complaint priority and status directly from the audit grid or details page.
- **Dossier Timelines**: Update progress status while appending custom log remarks visible to students.
- **Delete Complaints**: Remove redundant or inappropriate complaints.

---

## 🎓 Viva Questions & Answers (Final Year Project Guide)

### Q1. How does the user authentication work in this application?
* **Answer**: Authentication is handled using **JSON Web Tokens (JWT)**. When a student registers or logs in (or admin logs in), the backend validates their credentials using **bcryptjs** (to compare salted password hashes). If valid, a token is signed containing the user's `ID` and `role` (student/admin). The token is returned to the client, which stores it in `localStorage` and automatically attaches it in the `Authorization: Bearer <token>` header for all subsequent API requests using Axios interceptors.

### Q2. How did you prevent a student from voting multiple times on the same complaint?
* **Answer**: Duplicate voting is prevented at both the database and API levels:
  1. We designed a separate **Vote Model** containing `studentId` and `complaintId`.
  2. We applied a **compound unique index** on the database level: `VoteSchema.index({ studentId: 1, complaintId: 1 }, { unique: true });`. MongoDB will reject any attempt to save a duplicate pair.
  3. In the API controller, before registering a vote, we run a query `Vote.findOne({ studentId, complaintId })` and return a `400 Bad Request` if a record already exists.

### Q3. How is the image upload handled?
* **Answer**: We use **Multer** middleware on the backend. When a student submits a complaint form containing a file, Multer intercepts the `multipart/form-data` request, validates that the file is a valid image (JPEG/JPG/PNG) using a mime-type filter, gives it a unique timestamped filename, and writes it directly to the local `server/uploads/` folder. The relative file path is then saved under the `image` field in the database. The Express server exposes this directory as static assets so Vite can fetch and display them.

### Q4. How is the "Timeline history" implemented?
* **Answer**: The timeline history is implemented as an array of nested sub-documents inside the **Complaint Schema**. Whenever an admin updates the complaint's status or priority, the update controller pushes a new timeline entry containing the new status, a timestamp, and custom audit remarks into the `timeline` array before saving the document. The frontend loops through this array to render a visual vertical timeline node tree.
