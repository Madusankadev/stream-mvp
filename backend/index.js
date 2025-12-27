const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. DATABASE CONNECTION
mongoose.connect('mongodb://127.0.0.1:27017/stream-mvp')
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });

// 2. SCHEMAS & MODELS

// A. Video Schema
const videoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  videoUrl: { type: String }, 
  originalVideoUrl: { type: String }, 
  thumbnailUrl: { type: String }, 
  status: { type: String, default: 'uploading' },
  isHeroBanner: { type: Boolean, default: false },
  // Tags Field
  tags: { type: [String], default: [] }, 
  lessonId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Video = mongoose.model('Video', videoSchema);

// B. Request Schema
const requestSchema = new mongoose.Schema({
  userEmail: { type: String },
  requestTitle: { type: String, required: true },
  additionalInfo: { type: String },
  status: {
    type: String,
    enum: ['pending', 'fulfilled', 'rejected'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now }
});

const Request = mongoose.model('Request', requestSchema);

// C. Admin Schema
const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

const Admin = mongoose.model('Admin', adminSchema);


// 3. EXPRESS SETUP & MIDDLEWARE
const app = express();
// REPLACE: app.use(cors()); 
// WITH THIS:

app.use(cors({
  origin: "http://localhost:3000", // Allow your frontend port
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true // Allow cookies/headers if needed
}));
app.use(express.json());

// SECRET KEY
const JWT_SECRET = 'my_super_secret_key_123';

// 4. HELPER FUNCTION: TAG PARSER
// Converts "Action, Comedy, Sci-Fi" -> ["Action", "Comedy", "Sci-Fi"]
const parseTags = (tagString) => {
    if (!tagString) return [];
    return tagString.split(',').map(t => t.trim()).filter(t => t.length > 0);
};

// 5. ROUTES

// --- REQUEST ROUTES ---

app.post('/requests', async (req, res) => {
  try {
    const newRequest = new Request({
      userEmail: req.body.userEmail || 'Anonymous',
      requestTitle: req.body.requestTitle,
      additionalInfo: req.body.additionalInfo
    });
    await newRequest.save();
    res.json({ message: "Request submitted successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Failed to submit request" });
  }
});

app.get('/requests', async (req, res) => {
  try {
    const requests = await Request.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch requests" });
  }
});


// --- ADMIN & AUTH ROUTES ---

app.get('/setup-admin', async (req, res) => {
  try {
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    if (existingAdmin) return res.status(400).json({ message: "Admin already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);

    const newAdmin = new Admin({
      username: 'admin',
      password: hashedPassword
    });

    await newAdmin.save();
    res.json({ message: "Admin account created! Username: admin, Password: admin123" });
  } catch (error) {
    res.status(500).json({ error: "Setup failed" });
  }
});

app.post('/admin/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: admin._id }, JWT_SECRET, { expiresIn: '1h' });

    res.json({
      token,
      user: { username: admin.username }
    });

  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: "Access Denied" });

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: "Invalid Token" });
  }
};


// --- FILE UPLOAD SETUP ---

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); 
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});

const upload = multer({ storage: storage });

// Serve static files
app.use('/videos', express.static(path.join(__dirname, 'videos'), {
  setHeaders: (res, path) => {
    // These headers are REQUIRED for HLS to work in browsers
    if (path.endsWith('.m3u8')) {
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
    } else if (path.endsWith('.ts')) {
      res.setHeader('Content-Type', 'video/MP2T');
    }
  }
}));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const cpUpload = upload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]);


// --- VIDEO ROUTES ---

// 1. UPLOAD ROUTE (Includes Tag Parsing)
app.post('/upload', cpUpload, async (req, res) => {
  try {
    const lessonId = uuidv4();
    const videoFile = req.files['file'][0];
    const videoPath = videoFile.path;
    const outputPath = `./videos/${lessonId}`;
    const hlsPath = `${outputPath}/index.m3u8`;

    // Create output folder
    if (!fs.existsSync(outputPath)) {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    // Prepare URLs
    const videoUrl = `http://localhost:8000/videos/${lessonId}/index.m3u8`;
    let thumbnailUrl = "";
    if (req.files['thumbnail']) {
      thumbnailUrl = `http://localhost:8000/uploads/${req.files['thumbnail'][0].filename}`;
    }

    // Parse Boolean for Hero Banner (FormData sends strings)
    const isHero = req.body.isHeroBanner === 'true';

    // Parse Tags
    const tagsArray = parseTags(req.body.tags);

    // Create DB Entry
    const newVideo = new Video({
      title: req.body.title || "Untitled",
      description: req.body.description || "No description",
      lessonId: lessonId,
      videoUrl: videoUrl,
      originalVideoUrl: `http://localhost:8000/uploads/${videoFile.filename}`,
      thumbnailUrl: thumbnailUrl,
      status: 'processing',
      isHeroBanner: isHero,
      tags: tagsArray // <--- Saving Tags Here
    });

    await newVideo.save();

    // Start FFmpeg Transcoding
    const command = ffmpeg(videoPath, { timeout: 432000 })
      .addOptions([
        '-profile:v baseline',
        '-level 3.0',
        '-start_number 0',
        '-hls_time 10',
        '-hls_list_size 0',
        '-f hls',
        '-pix_fmt yuv420p',
        '-c:v libx264',
        '-c:a aac'
      ])
      .output(hlsPath);

    // Auto-generate thumbnail if none provided
    if (!thumbnailUrl) {
      ffmpeg(videoPath).screenshots({
        timestamps: ['20%'],
        filename: 'thumbnail.png',
        folder: outputPath,
        size: '320x240'
      }).on('end', () => {
        console.log('Auto-thumbnail generated');
      });
      newVideo.thumbnailUrl = `http://localhost:8000/videos/${lessonId}/thumbnail.png`;
      await newVideo.save();
    }

    // Handle FFmpeg Events
    command.on('end', async () => {
      console.log(`Transcoding finished for ${lessonId}`);
      newVideo.status = 'completed';
      await newVideo.save();
    })
      .on('error', async (err) => {
        console.error('Error:', err);
        newVideo.status = 'failed';
        await newVideo.save();
      })
      .run();

    res.json({
      message: "Upload received. Processing started.",
      lessonId: lessonId,
      video: newVideo
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Upload failed" });
  }
});

// 2. GET ALL VIDEOS
app.get('/videos', async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 });
    res.json(videos);
  } catch (error) {
    res.status(500).json({ error: "Could not fetch videos" });
  }
});

// 3. GET SINGLE VIDEO
app.get('/video/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: "Video not found" });
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: "Error fetching video" });
  }
});

// 4. SEARCH VIDEOS
app.get('/videos/search', async (req, res) => {
  try {
    const { q } = req.query;
    const searchRegex = new RegExp(q, 'i');

    const videos = await Video.find({
      $or: [
        { title: searchRegex },
        { description: searchRegex }
      ]
    });

    res.json(videos);
  } catch (error) {
    res.status(500).json({ error: "Search failed" });
  }
});

// 5. DELETE VIDEO
app.delete('/video/:id', async (req, res) => {
  try {
    const videoId = req.params.id;
    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ message: "Video not found" });

    // Delete folder
    const videoFolder = `./videos/${video.lessonId}`;
    if (fs.existsSync(videoFolder)) {
      fs.rmSync(videoFolder, { recursive: true, force: true });
    }

    // Delete Original
    if (video.originalVideoUrl) {
      const originalFileName = video.originalVideoUrl.split('/').pop();
      const originalPath = `./uploads/${originalFileName}`;
      if (fs.existsSync(originalPath)) {
        fs.unlinkSync(originalPath);
      }
    }

    // Delete Thumbnail
    if (video.thumbnailUrl && video.thumbnailUrl.includes('localhost')) {
      const thumbName = video.thumbnailUrl.split('/').pop();
      const thumbPath = `./uploads/${thumbName}`;
      if (fs.existsSync(thumbPath)) {
        fs.unlinkSync(thumbPath);
      }
    }

    await Video.findByIdAndDelete(videoId);
    res.json({ message: "Video deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Delete failed" });
  }
});

// 6. TOGGLE HERO STATUS
app.put('/video/:id/hero', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: "Video not found" });

    video.isHeroBanner = !video.isHeroBanner; 
    await video.save();
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: "Update failed" });
  }
});

const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});