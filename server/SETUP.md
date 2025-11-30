# Server Setup Instructions

## 1. Create .env file

Create a `.env` file in the `server` directory with the following content:

```
PORT=5000
MONGODB_URI=mongodb+srv://codez:codez123@codez.7wxzojy.mongodb.net/ecosim?retryWrites=true&w=majority
JWT_SECRET=ecosim_super_secret_jwt_key_2024_production
NODE_ENV=development
```

## 2. Install Dependencies

```bash
cd server
npm install
```

## 3. Start the Server

```bash
npm run dev
```

Or for production:
```bash
npm start
```

## Common Issues

### MongoDB Connection Error
- Make sure your MongoDB Atlas cluster allows connections from your IP
- Check that the connection string is correct
- Verify your MongoDB Atlas username and password

### Port Already in Use
- Change the PORT in .env file
- Or stop the process using port 5000

### Module Not Found
- Run `npm install` in the server directory
- Make sure all dependencies are installed




