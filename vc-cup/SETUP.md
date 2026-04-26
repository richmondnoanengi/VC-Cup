# VC Cup - Setup Instructions

## Quick Start (No Local Database Required!)

### Option 1: Using MongoDB Atlas (Recommended - Free Cloud Database)

#### Step 1: Create Free MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for free (no credit card required)
3. Create a new cluster (free tier M0)
4. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/vccup`)

#### Step 2: Backend Setup
```bash
cd /workspace/vc-cup/backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
MONGODB_URI=your_mongodb_atlas_connection_string_here
JWT_SECRET=vc-cup-secret-key-change-in-production
PORT=5000
EOF

# Replace with your actual MongoDB Atlas connection string in .env
# Example: MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.xxx.mongodb.net/vccup?retryWrites=true&w=majority

# Start the backend server
npm run dev
```

The server should start on http://localhost:5000

#### Step 3: Frontend Setup
Open a NEW terminal window:
```bash
cd /workspace/vc-cup/frontend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
VITE_API_URL=http://localhost:5000/api
EOF

# Start the frontend development server
npm run dev
```

The frontend will start on http://localhost:5173 (or another port if 5173 is busy)

#### Step 4: Create Admin User
Since there's no UI for creating admin users yet, you have two options:

**Option A: Use the API directly**
```bash
# First, register a normal user via the UI at http://localhost:5173/signup
# Then, update the user to admin in MongoDB Atlas:
# 1. Go to your MongoDB Atlas dashboard
# 2. Click "Browse Collections"
# 3. Select the "users" collection
# 4. Find your user document
# 5. Click edit and change "role": "player" to "role": "admin"
# 6. Save the document
```

**Option B: Run this quick script** (after backend is running):
```bash
cd /workspace/vc-cup/backend
node create-admin.js
```

### Option 2: Using Docker (If you have Docker installed)

If you prefer to run MongoDB locally but don't want to install it:

```bash
# Start MongoDB with Docker
docker run -d -p 27017:27017 --name vccup-mongo mongo:latest

# Then follow Step 2 and Step 3 above, but use:
# MONGODB_URI=mongodb://localhost:27017/vccup
```

### Option 3: Using Mock Data (No Database at All)

I can also create a version with in-memory storage for testing purposes (data resets on restart).

---

## Accessing the Application

1. **Frontend**: http://localhost:5173
2. **Backend API**: http://localhost:5000

### Default Test Accounts (after creating them):

**Player Account:**
- Email: player@test.com
- Password: password123

**Admin Account:**
- Email: admin@test.com
- Password: admin123
- (Remember to change role to "admin" in database as described above)

---

## Troubleshooting

### Backend won't start:
- Check if port 5000 is available: `lsof -i :5000`
- Kill the process if needed: `kill -9 <PID>`
- Make sure .env file exists with correct MongoDB URI

### Frontend won't start:
- Check if port 5173 is available
- Make sure you're in the frontend directory
- Run `npm install` again if you get module errors

### Can't connect to MongoDB:
- Verify your MongoDB Atlas connection string
- Make sure your IP address is whitelisted in MongoDB Atlas (use 0.0.0.0/0 for development)
- Check that your username/password are URL-encoded in the connection string

---

## Project Structure

```
vc-cup/
├── backend/           # Node.js + Express API
│   ├── models/        # Database models
│   ├── routes/        # API routes
│   ├── controllers/   # Business logic
│   ├── middleware/    # Auth middleware
│   └── server.js      # Entry point
└── frontend/          # React + Vite + Tailwind
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Page components
    │   └── context/     # React context (auth)
    └── public/
```

---

## Next Steps After Setup

1. Register a player account at http://localhost:5173/signup
2. Login and complete your profile (name, position, photo, team)
3. Create an admin account and update role in database
4. Login as admin to approve/reject players
5. Enjoy the VC Cup tournament management system!

For any issues, check the console logs in both terminal windows.
