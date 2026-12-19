const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Report = require('./models/Report');

const app = express();
app.use(cors());
app.use(express.json());

let isMongoConnected = false;
const localFile = path.join(__dirname, 'reports.json');

if (!fs.existsSync(localFile)) {
  fs.writeFileSync(localFile, JSON.stringify([]));
}

mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    isMongoConnected = true;
    console.log('MongoDB Atlas Connected Successfully');
  })
  .catch(() => {
    isMongoConnected = false;
    console.log('Running in local mode (college proxy blocks port 27017; MongoDB Atlas will connect automatically on Render)');
  });

app.get('/', (req, res) => {
  res.send('College Lost & Found API is running');
});

app.get('/api/reports', async (req, res) => {
  try {
    const { search } = req.query;
    if (isMongoConnected) {
      const filter = search ? { itemName: { $regex: search, $options: 'i' } } : {};
      const reports = await Report.find(filter).sort({ createdAt: -1 });
      return res.status(200).json(reports);
    }

    let reports = JSON.parse(fs.readFileSync(localFile, 'utf8'));
    if (search) {
      reports = reports.filter((r) =>
        r.itemName.toLowerCase().includes(search.toLowerCase())
      );
    }
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reports', error: error.message });
  }
});

app.post('/api/reports', async (req, res) => {
  try {
    const { itemName, description, location, date, reportType } = req.body;
    if (!itemName || !description || !location || !date || !reportType) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (isMongoConnected) {
      const newReport = await Report.create({
        itemName,
        description,
        location,
        date,
        reportType,
      });
      return res.status(201).json(newReport);
    }

    const reports = JSON.parse(fs.readFileSync(localFile, 'utf8'));
    const newReport = {
      _id: Date.now().toString(),
      itemName: itemName.trim(),
      description: description.trim(),
      location: location.trim(),
      date,
      reportType,
      createdAt: new Date().toISOString(),
    };
    reports.unshift(newReport);
    fs.writeFileSync(localFile, JSON.stringify(reports, null, 2));
    res.status(201).json(newReport);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create report', error: error.message });
  }
});

app.delete('/api/reports/:id', async (req, res) => {
  try {
    if (isMongoConnected) {
      const deleted = await Report.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ message: 'Report not found' });
      return res.status(200).json({ message: 'Report deleted successfully' });
    }

    let reports = JSON.parse(fs.readFileSync(localFile, 'utf8'));
    reports = reports.filter((r) => r._id !== req.params.id);
    fs.writeFileSync(localFile, JSON.stringify(reports, null, 2));
    res.status(200).json({ message: 'Report deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete report', error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
