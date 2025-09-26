# EmailBox - AI-Powered Email Aggregator

## Overview
A full-stack email management system for sending, receiving, and organizing emails. Built for smooth user experience with a **React frontend** and **Node.js backend**. Supports **Docker** for easy setup.

---

## Features
- Send & receive emails  
- Email categorization & search  
- User authentication (login & registration)  
- Responsive UI (desktop & mobile)  
- Docker support  

---

## Technologies
- **Frontend:** React, TypeScript, CSS  
- **Backend:** Node.js, Express  
- **Database:** *(Specify your DB)*  
- **Containerization:** Docker, Docker Compose  

---

## Setup & Run

### Prerequisites
- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/install/)  
- Node.js & npm (optional if running without Docker)  

### Clone Repository
```bash
git clone https://github.com/Aadhi-nety/Email.git
cd Email
````
### Using Docker
````bash
docker-compose up --build
````
### Local Development (Without Docker)
````bash
# Install dependencies for frontend
cd frontend
npm install

# Install dependencies for backend
cd ../backend
npm install

# Run frontend
cd ../frontend
npm start

# Run backend
cd ../backend
npm run dev
````
### Access Application
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

### Git Push Commands (Clean Repo)
````bash
# Remove existing Git history (optional)
rm -rf .git  # Linux/macOS
# Remove-Item -Recurse -Force .git  # PowerShell for Windows

# Initialize new Git repository
git init
git branch -M main

# Create .gitignore
echo "node_modules/" > .gitignore
echo ".next/" >> .gitignore
echo "dist/" >> .gitignore
echo "build/" >> .gitignore
echo ".env" >> .gitignore

# Add and commit
git add .
git commit -m "Initial commit"

# Add remote and push
git remote add origin git@github.com:Aadhi-nety/Email.git
git push -u origin main --force
````

````




