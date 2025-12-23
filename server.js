
const express = require('express');
const fs = require('fs');
const path = require('path');



const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.text());

const INPUT_FILE = path.join(__dirname, 'input.txt');
const OUTPUT_FILE = path.join(__dirname, 'output.txt');

app.get('/file', (req, res) => {
    if (!fs.existsSync(INPUT_FILE)) {
        return res.status(404).json({
            error: 'file not found',
            message: 'input.txt does not exist'
        });
    }
    const readStream = fs.createReadStream(INPUT_FILE, { encoding: 'utf8' });

    readStream.on('error', (err) => {
        console.error('Error reading file:', err);
        if (!res.headersSent) {
            res.status(500).json({
                error: 'internal server error',
                message: 'failed to read file'
            });
        }
    });
    res.setHeader('Content-Type', 'text/plain');

    readStream.pipe(res);
});


app.get('/file-simple', (req,res) => {
    fs.readFile(INPUT_FILE, 'utf8', (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                return res.status(404).json({
                    error: 'file not found',
                    message: 'input.txt does not exist'
                });
            }
            console.error('error reading file:', err);
            return res.status(500).json({
                error: 'internal server error',
                message: 'failed to read file'
            });
        }
        res.send(data);
    });
});
app.post('/file', (req, res) => {
    const data = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    if (!data || data.trim() === '') {
        return res.status(400).json({
            error: 'bad request',
            message: 'request body cannot be empty'
        });
    }
    const writeStream = fs.createWriteStream(OUTPUT_FILE, { encoding: 'utf8' });
    writeStream.on('error', (err) => {
        console.error('Error writing file:', err);
        if (!res.headersSent) {
            res.status(500).json({
                error: 'internal server error',
                message: 'failed to write file'
            });
        }

    });

    writeStream.on('finish', () => {
        res.status(201).json({
            success: true,
            message: 'data written to output.txt seccessfully',
            bytesWritten: Buffer.byteLength(data, 'utf8')

        });
    });

    writeStream.write(data);
    writeStream.end();
});

app.post('/file-simple', (req, res) => {
    const data = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    if (!data || data.trim() === '') {
        return res.status(400).json({
            error: 'bad request',
            message: 'request body cannot be empty'
        });
    }
    fs.writeFile(OUTPUT_FILE, data, 'utf8', (err) => {
        if (err) {
            console.error('error writing file:', err);
            return res.status(500).json({
                error: 'internal server error',
                message: 'failed to write file'
            });
        }
        res.status(201).json({
            success: true,
            message: 'data written to output.txt successfully'
        });
    });
});

app. get('/health', (req, res) => {
    res.json({ status: 'ok', timeStamp: new Date().toISOString() });

});

app.use((req, res) => {
    res.status(404).json({
        error: 'not found',
        message: 'the request endpoint does not exist'

    });
});

app.listen(PORT, () => {
    console.log(`server is running on http://localhost:${PORT}`);
    console.log(`\nAvailable endpoints:`);
    console.log(`GET /file     -read input.txt (using streams)`);
    console.log(`GET /file-simple  - read input.txt (using fs.readFile)`)
    console.log(` POST /file - write to output.txt (using streams)`)
    console.log(` POST /file-simple - write to output.txt (using fs.writeFile)`);
    console.log(` GET  /health - health check`);
    });