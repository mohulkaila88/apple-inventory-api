# Apple Inventory API

A RESTful API for managing Apple product inventory (iPhones, iPads, Macs, AirPods) built with Node.js, Express, and PostgreSQL.

## 🚀 Quick Start

### 1. Local Setup

```bash
# Create a new folder for your project
mkdir apple-inventory-api
cd apple-inventory-api

# Copy all the files from the artifacts into this folder:
# - server.js
# - package.json
# - .env.example
# - .gitignore

# Create your .env file
cp .env.example .env

# Edit .env and add your Neon database URL
# DATABASE_URL=postgresql://your-actual-connection-string

# Install dependencies
npm install

# Start the server
npm start

# Or use nodemon for development (auto-restart on changes)
npm run dev
```

### 2. Get Your Neon Connection String

1. Go to your Neon dashboard: https://console.neon.tech
2. Select your project
3. Click "Connection Details"
4. Copy the connection string (it looks like: `postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/dbname?sslmode=require`)
5. Paste it in your `.env` file

### 3. Test Locally

Open your browser or use a tool like Postman/Thunder Client:
- http://localhost:3000 - Should show API documentation

## 📡 API Endpoints

### Get All Items
```
GET /api/inventory
```

### Get Item by ID
```
GET /api/inventory/:id
```

### Get Item by SKU
```
GET /api/inventory/sku/:sku
Example: GET /api/inventory/sku/IPHONE-15-PRO-256-BLK
```

### Get Items by Category
```
GET /api/inventory/category/:category
Examples:
- GET /api/inventory/category/iPhone
- GET /api/inventory/category/iPad
- GET /api/inventory/category/Mac
- GET /api/inventory/category/AirPods
```

### Search Inventory
```
GET /api/inventory/search?q=pro
```

### Create New Item
```
POST /api/inventory
Content-Type: application/json

{
  "sku": "IPHONE-16-128-BLK",
  "name": "iPhone 16 128GB Black",
  "quantity": 100,
  "price": 899.99,
  "category": "iPhone",
  "location": "Warehouse-A"
}
```

### Update Item
```
PUT /api/inventory/:id
Content-Type: application/json

{
  "quantity": 75,
  "price": 849.99
}
```

### Delete Item
```
DELETE /api/inventory/:id
```

## 🌐 Deploy to Render

### Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Apple Inventory API"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Render

1. Go to https://render.com and sign up/login
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: apple-inventory-api (or whatever you want)
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Add Environment Variable:
   - **Key**: `DATABASE_URL`
   - **Value**: Your Neon connection string
6. Click "Create Web Service"

Render will automatically deploy your API! You'll get a URL like:
`https://apple-inventory-api.onrender.com`

### Step 3: Test Your Live API

```bash
# Test with curl
curl https://your-app-name.onrender.com/api/inventory

# Or open in browser
https://your-app-name.onrender.com/api/inventory
```

## 📝 Notes

- **Free tier limitations**: The API will spin down after 15 minutes of inactivity. First request after sleep takes ~30 seconds.
- **Auto-deploy**: Every time you push to GitHub, Render automatically redeploys.
- **Logs**: Check Render dashboard for logs if something goes wrong.

## 🧪 Testing with curl

```bash
# Get all items
curl https://your-app.onrender.com/api/inventory

# Get iPhones only
curl https://your-app.onrender.com/api/inventory/category/iPhone

# Search for Pro models
curl https://your-app.onrender.com/api/inventory/search?q=pro

# Create new item
curl -X POST https://your-app.onrender.com/api/inventory \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "TEST-001",
    "name": "Test Product",
    "quantity": 10,
    "price": 99.99,
    "category": "iPhone",
    "location": "Warehouse-A"
  }'
```

## 🔒 Security Note

For production use, you should add:
- API key authentication
- Rate limiting
- Input validation
- HTTPS only
- CORS configuration for specific domains