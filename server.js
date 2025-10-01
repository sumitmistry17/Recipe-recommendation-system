// --- Back-End Server for Recipe Recommendation System ---

// 1. Import necessary packages
const express = require('express');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

// 2. Setup the Express app
const app = express();
const port = 3000; // The port your server will run on

// 3. Middleware: This tells Express to serve your static files (html, css, js)
// from the project's root directory.
app.use(express.static(__dirname));

// 4. API Endpoint: This is the URL your front-end will call to get recipes.
app.get('/api/recipes', (req, res) => {
    const results = [];
    fs.createReadStream(path.join(__dirname, 'recipes.csv'))
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
            // When the CSV has been fully read, send the data as a JSON response.
            res.json(results);
        })
        .on('error', (error) => {
            console.error('Error reading CSV file:', error);
            res.status(500).json({ error: 'Failed to read recipe data.' });
        });
});

// 5. Start the server
app.listen(port, () => {
    console.log(`Server is running! Open your browser and go to http://localhost:${port}`);
});
