const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = 5000;

// --- IMPORTANT ---
// Replace <password> with your actual database password!
const DB_URI = "mongodb+srv://hamballabeebcs25_db_user:<password>@marstraking.tnmdu6q.mongodb.net/?appName=MarsTraking"; //To connect to MongoDB Atlas input the password 

// Middleware
app.use(cors());
app.use(express.json());

// --- MongoDB Integration ---

// 1. Define the Package Schema
const packageSchema = new mongoose.Schema({
  trackingId: { type: String, required: true, unique: true },
  details: String,
  status: String,
});

// 2. Create the Package Model
const Package = mongoose.model('Package', packageSchema);

// 3. Connect to the Database
mongoose.connect(DB_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    seedDatabase(); // Seed the database after connecting
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
  });

// 4. Seed the database with initial data if it's empty
const seedDatabase = async () => {
  try {
    const count = await Package.countDocuments();
    if (count === 0) {
      console.log('No packages found. Seeding database...');
      await Package.insertMany([
        { trackingId: "MARS-1234", details: "Cargo Manifest: Emergency medical supplies and a replacement water purifier.", status: "In Transit" },
        { trackingId: "MARS-5678", details: "Cargo Manifest: Geological survey equipment and 3 months of ration packs.", status: "Landed" },
        { trackingId: "MARS-9012", details: "Cargo Manifest: Spare parts for the 'Ares VI' rover and personal mail.", status: "Delayed" }
      ]);
      console.log('Database seeded successfully.');
    } else {
      console.log('Database already contains data.');
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
};


// --- API Endpoint (now using MongoDB) ---
app.get('/api/package/:trackingId', async (req, res) => {
  try {
    const { trackingId } = req.params;
    const pkg = await Package.findOne({ trackingId: trackingId });

    if (pkg) {
      res.json(pkg);
    } else {
      res.status(404).json({ error: "Package not found in the database" });
    }
  } catch (err) {
    console.error('API Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});