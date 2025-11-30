# 🌱 EcoSim - Virtual Plant Ecosystem

A gamified productivity application that combines the Pomodoro Technique with environmental awareness. Plant virtual trees that grow as you complete tasks and Pomodoro sessions!

## Features

- 🌳 **Virtual Tree Garden**: Plant and grow different species of trees
- ⏱️ **Pomodoro Timer**: Built-in timer with work/break cycles
- ✅ **Task Management**: Create and complete tasks to earn experience
- 📊 **Progress Tracking**: Monitor your productivity stats
- 🎨 **Beautiful Animations**: Smooth animations using Framer Motion
- 🌱 **Gamification**: Trees grow based on your productivity achievements

## Tech Stack

- **Backend**: Node.js + Express + MongoDB
- **Frontend**: React + Framer Motion
- **Authentication**: JWT-based auth
- **Database**: MongoDB with Mongoose

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd Vsim
```

2. Install dependencies for all projects:
```bash
npm run install-all
```

3. Set up environment variables:

Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecosim
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

4. Start MongoDB (if running locally):
```bash
# Make sure MongoDB is running on your system
```

5. Run the application:

For development (runs both server and client):
```bash
npm run dev
```

Or run them separately:

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run client
```

6. Open your browser:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
Vsim/
├── server/                 # Backend
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   └── index.js           # Server entry point
├── client/                # Frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # React context
│   │   └── App.js         # Main app component
│   └── public/
└── package.json           # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Trees
- `GET /api/trees` - Get all user's trees
- `POST /api/trees` - Plant a new tree
- `GET /api/trees/:id` - Get single tree
- `POST /api/trees/:id/experience` - Add experience to tree
- `DELETE /api/trees/:id` - Delete tree

### Tasks
- `GET /api/tasks` - Get all user's tasks
- `POST /api/tasks` - Create new task
- `POST /api/tasks/:id/complete` - Complete a task
- `DELETE /api/tasks/:id` - Delete task

### Pomodoro
- `POST /api/pomodoro/complete` - Complete a Pomodoro session
- `GET /api/pomodoro/stats` - Get user statistics

## How It Works

1. **Register/Login**: Create an account to start your journey
2. **Plant Trees**: Choose from different tree species and plant them in your garden
3. **Complete Tasks**: Create tasks and mark them complete to earn experience
4. **Use Pomodoro Timer**: Complete Pomodoro sessions (25 minutes) to grow your trees
5. **Watch Trees Grow**: Trees level up through 10 stages as you earn experience
6. **Track Progress**: Monitor your productivity stats and achievements

## Experience System

- **Task Completion**: 50 XP (default, customizable)
- **Pomodoro Completion**: 50 XP (2 XP per minute)
- **Tree Growth**: Trees advance through 10 stages, requiring increasing amounts of experience

## Future Enhancements

- [ ] Social features (share gardens, leaderboards)
- [ ] More tree species and customization options
- [ ] Achievement system
- [ ] Daily challenges
- [ ] Tree decorations and accessories
- [ ] Mobile app version

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.




