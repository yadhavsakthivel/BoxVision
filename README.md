<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# 📦 BoxVision AI

**AI-Based 3D Box Volume Estimation Using a Single Camera**

## 📖 About

BoxVision AI is a computer vision application that estimates the **Length, Width, Height, and Volume (cm³)** of a rectangular box using a single smartphone image or a live webcam. The system uses AI and image processing to measure the box without requiring a depth camera or LiDAR.

---

## ✨ Features

* 📷 Upload an image
* 🎥 Live webcam scanning
* 📐 Automatic box detection
* 📏 Dimension estimation (Length, Width, Height)
* 📦 Volume calculation
* 🌙 Dark & Light mode
* 📊 Analysis history
* 📄 PDF report generation
* 💻 Responsive design

---

## 🛠️ Technologies Used

### Frontend

* React
* Next.js
* TypeScript
* Tailwind CSS

### Backend

* FastAPI
* Python

### Computer Vision

* OpenCV
* YOLOv11
* PyTorch

### Database

* PostgreSQL

---

## 🚀 How It Works

1. Upload an image or start the webcam.
2. Detect the calibration marker.
3. Detect the box.
4. Estimate the box dimensions.
5. Calculate the volume.
6. Display the results.

---

## 📂 Project Structure

```text
boxvision-ai/
│
├── frontend/
├── backend/
├── uploads/
├── reports/
├── README.md
└── docker-compose.yml
```

---

## ▶️ Run the Project

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## 📊 Output

The application displays:

* Length (cm)
* Width (cm)
* Height (cm)
* Volume (cm³)
* Confidence Score

---

## 🌐 Browser Support

* Google Chrome
* Microsoft Edge
* Mozilla Firefox
* Safari

---

## 📄 License

This project is developed for educational purposes.

