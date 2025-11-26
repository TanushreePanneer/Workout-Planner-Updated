Workout Planner – MERN Stack Application

The Workout Planner is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application that allows users to create, manage, and track their workout plans.
It includes secure user authentication, CRUD functionality for workout entries, and a clean interface for managing fitness routines.

Features
User Management
User Registration with email & password
Secure Login using JWT-based authentication
Protected routes based on user authorization
Workout Planner
Create custom workout plans
Add exercises, sets, reps, and additional notes
View, update, and delete existing workouts
Track progress through an organized dashboard
Core Functionalities
Full CRUD operations for workout plans
Persistent data storage using MongoDB
Responsive UI built with React
RESTful API built with Express.js & Node.js

Tech Stack
Frontend:
React.js
Axios
CSS / Tailwind / or custom styling

Backend:
Node.js
Express.js
MongoDB + Mongoose

JSON Web Tokens (JWT) for authentication

Installation & Setup
Clone the Repository
git clone https://github.com/TanushreePanneer/Workout-Planner-Updated.git

Install Dependencies

Backend
cd backend
npm install


Frontend
cd ../frontend
npm install

Setup Environment Variables
Inside the backend folder, create a file named .env and add:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000

Run the Application
Start backend server

cd backend
npm start


Start frontend

cd ../frontend
npm start


The frontend will be available at:
http://localhost:3000

The backend will run on:
http://localhost:5000
