const express = require('express');
const { db } = require('./src/db'); // Adjust path
const { users } = require('./src/db/schema'); // Adjust path

const app = express();
app.use(express.json());

// Create a new user
app.post('/users', async (req, res) => {
    const { email, name } = req.body;
    // Drizzle's insert syntax is very SQL-like
    const newUser = await db.insert(users).values({
        email,
        name,
    }).returning(); // .returning() gets the created record back

    res.json(newUser[0]);
});

// Get all users with their posts
app.get('/users', async (req, res) => {
    // Drizzle's relational query syntax
    const allUsers = await db.query.users.findMany({
        with: {
            posts: true, // This will include the related posts
        },
    });
    res.json(allUsers);
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});