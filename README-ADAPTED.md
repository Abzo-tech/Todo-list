# Frontend-Backend Integration Guide

## Overview

This frontend application has been adapted to work with the TypeScript/Node.js/Express backend. The system provides a complete todo management application with authentication, task sharing, image uploads, and archiving features.

## Architecture

- **Frontend**: React + Vite (Port 5173)
- **Backend**: Node.js + Express + TypeScript (Port 3000)
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT-based system

## Features

✅ **User Authentication**
- User registration and login
- JWT token-based authentication
- Protected routes and API endpoints

✅ **Task Management**
- Create, read, update, delete tasks
- Mark tasks as complete/incomplete
- Task descriptions and titles

✅ **Advanced Features**
- Task sharing with other users
- Image upload for tasks
- Task archiving and unarchiving
- View archived tasks separately

✅ **User Interface**
- Modern, responsive design
- Real-time statistics
- Intuitive task filtering
- Beautiful gradient UI

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MySQL database
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd /path/to/backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file with:
   ```
   DATABASE_URL="mysql://username:password@localhost:3306/database_name"
   JWT_SECRET="your-secret-key"
   PORT=3000
   ```

4. **Set up database**:
   ```bash
   npm run migrate
   npm run seed
   ```

5. **Start backend server**:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd todo-list
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration

### Tasks
- `GET /tasks` - Get all user tasks
- `POST /tasks` - Create new task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `PATCH /tasks/:id/toggle` - Toggle task completion

### Task Features
- `POST /tasks/:id/share` - Share task with user
- `GET /tasks/:id/shares` - Get task shares
- `GET /tasks/shared-with-me` - Get shared tasks
- `POST /tasks/:id/upload-image` - Upload task image
- `PATCH /tasks/:id/archive` - Archive task
- `PATCH /tasks/:id/unarchive` - Unarchive task
- `GET /tasks/archived/all` - Get all archived tasks

### User Search
- `GET /tasks/user-by-email/:email` - Find user by email

## Usage

1. **Start both servers** (backend on 3000, frontend on 5173)
2. **Open browser** and go to `http://localhost:5173`
3. **Register** a new account or login with existing credentials
4. **Create tasks** using the form
5. **Manage tasks** using the available actions (edit, delete, share, archive)
6. **Upload images** to tasks using the image button
7. **Share tasks** with other users using their email
8. **Archive completed tasks** to keep your list organized

## Development

### Project Structure

```
todo-list/
├── src/
│   ├── components/     # React components
│   ├── context/        # React context providers
│   ├── pages/          # Page components
│   └── assets/         # Static assets
├── public/             # Public files
└── package.json        # Dependencies and scripts
```

### Key Components

- **AuthProvider**: Manages user authentication state
- **TodoProvider**: Manages task data and operations
- **TodoList**: Main task list component
- **TodoItem**: Individual task component
- **TaskShare**: Task sharing modal
- **ImageUpload**: Image upload functionality

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure backend CORS is configured for port 5173
2. **Authentication Issues**: Check JWT token validity
3. **Database Connection**: Verify MySQL connection and credentials
4. **Port Conflicts**: Ensure ports 3000 and 5173 are available

### Debug Steps

1. Check browser console for JavaScript errors
2. Verify API calls in browser network tab
3. Check backend server logs for errors
4. Ensure database is properly seeded

## Production Deployment

1. **Build frontend**:
   ```bash
   npm run build
   ```

2. **Build backend**:
   ```bash
   npm run build
   ```

3. **Start production servers**:
   ```bash
   npm start
   ```

## Contributing

When making changes:
1. Test both frontend and backend functionality
2. Ensure API compatibility
3. Update documentation as needed
4. Follow existing code patterns

## Support

For issues or questions:
1. Check the troubleshooting section
2. Verify setup instructions are followed
3. Check browser and server logs
4. Ensure all dependencies are installed correctly
