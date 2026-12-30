# TakshAyu Healthcare — Futuristic Web Platform

A full-stack futuristic B2B/D2C Medicine & Nutraceutical Manufacturing web application built with **Python (Flask)**, **MongoDB**, **JavaScript**, and **CSS** — tailored to the **TakshAyu Healthcare** brand logo, slate-navy & cyan palette, and company catalogue.

## Key Features
- **Interactive Bio-Tech Landing Page**: Animated molecular particle canvas, custom isometric SVG TakshAyu logo, dark cyber-bio & clean lab light theme switcher.
- **Live Plant Capacity Simulator**: Interactive telemetry backed by Flask `/api/capacity/simulate` reflecting TakshAyu's real capacity (`100,000 Tablets/hr`, `60,000 Capsules/hr`, `20,000 Syrups/day`, `3 Ton Powder/day`).
- **MongoDB Smart Product Catalogue (`/catalogue`)**: Real-time search, 12 dosage format filters, 3 therapeutic range filters (Nutraceuticals, Sports Supplements, Effervescent), and holographic spec inspection modal.
- **Private Label Formulation Configurator & Quote Tracker (`/configurator`)**: Interactive custom formulation builder that generates a unique Reference ID (`TAH-YYYY-XXXX`), saves to MongoDB, supports printable spec sheets, and provides live quote status tracking.
- **Admin Command Center (`/admin`)**: Session-protected portal to add/delete product SKUs, update Private Label Quote stages, and manage B2B contact inquiries in MongoDB.

## Run Locally (Windows)
1. Ensure **MongoDB** service is running (`mongodb://localhost:27017`).
2. Activate virtual environment and start Flask:
   ```powershell
   .\.venv\Scripts\python.exe app.py
   ```
3. Open `http://127.0.0.1:5000` in your browser.
4. Default Admin Login (`/admin/login`): `admin` / `TakshAyu@2026` (change in `.env`).

## Deploy to Live Server
1. Copy `.env.example` to `.env` on your server and set:
   - `FLASK_ENV=production`
   - Strong random `SECRET_KEY`
   - Live `MONGO_URI` (e.g., MongoDB Atlas `mongodb+srv://...`)
   - Updated `ADMIN_USERNAME` and `ADMIN_PASSWORD`
2. Run with Gunicorn (Linux):
   ```bash
   gunicorn -w 4 -b 0.0.0.0:8000 wsgi:app
   ```
