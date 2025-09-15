const fs = require("fs");
const path = require("path");

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Created folder: ${dirPath}`);
  }
}

function createFile(filePath, content = "") {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content);
    console.log(`📄 Created file: ${filePath}`);
  }
}

const base = process.cwd();

const folders = [
  "src/app/dashboard",
  "src/app/api/bookings/today",
  "src/app/api/bookings/trends",
  "src/app/api/scrape",
  "src/components/ui",
  "src/components/dashboard",
  "src/components/layout",
  "src/lib",
  "src/types",
  "scraper",
  "infrastructure",
  "docs",
];

const files = [
  "README.md",
  ".env.example",
  "package.json",
  "next.config.js",
  "tailwind.config.js",
  "tsconfig.json",
  "components.json",
  "src/app/layout.tsx",
  "src/app/page.tsx",
  "src/app/dashboard/page.tsx",
  "src/app/api/bookings/route.ts",
  "src/app/api/bookings/today/route.ts",
  "src/app/api/bookings/trends/route.ts",
  "src/app/api/scrape/route.ts",
  "src/components/dashboard/BookingCard.tsx",
  "src/components/dashboard/TrendsChart.tsx",
  "src/components/dashboard/BookingTable.tsx",
  "src/components/layout/Header.tsx",
  "src/components/layout/Sidebar.tsx",
  "src/lib/database.ts",
  "src/lib/scraper.ts",
  "src/lib/utils.ts",
  "src/types/booking.ts",
  "scraper/lambda_function.py",
  "scraper/scraper.py",
  "scraper/database.py",
  "scraper/requirements.txt",
  "scraper/deploy.sh",
  "infrastructure/lambda-deployment.zip",
  "infrastructure/aws-setup.md",
  "docs/API.md",
  "docs/DEPLOYMENT.md",
];

folders.forEach((folder) => ensureDir(path.join(base, folder)));
files.forEach((file) => createFile(path.join(base, file)));

console.log("\n✅ Project structure created successfully!");
