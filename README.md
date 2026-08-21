# BRICKS - Brick Manufacturing Management System

Welcome to the BRICKS repository! This project is a comprehensive full-stack web application designed for a brick manufacturing business. It features a modern, intuitive, and responsive user interface combined with a robust backend architecture.

## Overview

BRICKS is built using the MERN stack (MongoDB, Express, React, Node.js) and aims to streamline business operations, from tracking inventory and products to managing user authentication and business logic. The platform is designed with a premium aesthetic, featuring smooth animations, responsive design, and state-of-the-art web technologies.
Live Demo: https://brick-lime.vercel.app/

## Technology Stack

### Frontend
- **React.js**: Functional components with hooks for an interactive user interface.
- **Vite**: Next-generation frontend tooling for fast development and optimized builds.
- **Tailwind CSS**: Utility-first CSS framework for rapid and responsive UI styling.
- **Framer Motion**: Production-ready animation library for React.
- **Recharts**: Composable charting library built on React components.
- **Lucide React**: Beautiful and consistent icon set.
- **React Router**: Declarative routing for React applications.

### Backend
- **Node.js**: Asynchronous event-driven JavaScript runtime.
- **Express.js**: Fast, unopinionated, minimalist web framework for Node.js.
- **MongoDB & Mongoose**: NoSQL database and elegant mongodb object modeling for Node.js.
- **JWT (JSON Web Tokens)**: Secure data transmission and user authentication.
- **Bcrypt.js**: Library to help hash passwords for enhanced security.
- **Nodemailer**: Module for Node.js to allow easy email sending.

## Project Structure

The repository is organized into two main directories:

- `/frontend`: Contains the React/Vite frontend application.
- `/backend`: Contains the Node/Express backend API.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB instance (local or Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/talhak739/BRICKS.git
   cd BRICKS
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory and add your environment variables (e.g., `PORT`, `MONGO_URI`, `JWT_SECRET`).

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   npm start
   ```

2. **Start the Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```

## Security & Best Practices

- **Environment Variables**: Sensitive data such as API keys and database credentials are kept out of source control using `.env` files.
- **Authentication**: JWT-based authentication ensures secure access to protected endpoints.
- **Password Hashing**: User passwords are encrypted using `bcrypt.js` before being stored in the database.
- **CORS**: Cross-Origin Resource Sharing is configured to prevent unauthorized access to the API.

## License

This project is licensed under the MIT License.
