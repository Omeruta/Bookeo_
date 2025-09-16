# 🎯 Bookeo Scraper Dashboard

A **production-ready dashboard** for tracking and analyzing escape room bookings from Bookeo-powered websites.  
Built with **Next.js, Supabase, and AWS Lambda** – designed for automation, scalability, and insights.

---

## 🌟 Features

✅ **Real-Time Monitoring** – Scrapes bookings every 5 minutes  
📊 **Analytics Dashboard** – View trends, daily stats, and insights  
🔄 **Live Updates** – Auto-refresh for always-fresh data  
🎨 **Modern UI** – Clean, responsive design with dark mode  
☁️ **Serverless Architecture** – AWS Lambda + Supabase + Vercel  
📱 **Mobile-Friendly** – Works flawlessly on any device  

---

## 🛠 Tech Stack

| Layer        | Technology |
|-------------|------------|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| **Backend** | Next.js API Routes, Supabase PostgreSQL |
| **Scraping** | Playwright (TypeScript + Python) |
| **Scheduling** | AWS Lambda + EventBridge |
| **Deployment** | Vercel (Frontend) + AWS (Scraper) |
| **Charts** | Recharts |

---

## 🚀 Quick Start

### 1️⃣ Prerequisites
Make sure you have:
- **Node.js** v18+  
- **npm** or **yarn**  
- A **Supabase** account + project  
- An **AWS** account (for Lambda scheduling)

---

### 2️⃣ Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Omeruta/Bookeo_.git
cd bookeo-scraper-dashboard
npm install
