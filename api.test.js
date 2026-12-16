const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const testDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'games-to-play-'));
process.env.DATA_FILE = path.join(testDirectory, 'games.json');

const { app } = require('./server');

function request(server, method, requestPath, body) {
  return new Promise((resolve, reject) => {
    const requestBody = body ? JSON.stringify(body) : null;
    const requestOptions = {
      hostname: '127.0.0.1',
      port: server.address().port,
      path: requestPath,
      method,
      headers: requestBody
        ? {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(requestBody)
          }
        : {}
    };

    const clientRequest = http.request(requestOptions, (response) => {
      let responseBody = '';
      response.on('data', (chunk) => { responseBody += chunk; });
      response.on('end', () => {
        resolve({
          statusCode: response.statusCode,
          body: responseBody ? JSON.parse(responseBody) : null
        });
      });
    });

    clientRequest.on('error', reject);
    if (requestBody) clientRequest.write(requestBody);
    clientRequest.end();
  });
}

describe('Games API', () => {
  let server;

  beforeAll((done) => {
    server = app.listen(0, done);
  });

  afterAll((done) => {
    server.close(() => {
      fs.rmSync(testDirectory, { recursive: true, force: true });
      done();
    });
  });

  test('adds a game without requiring a note', async () => {
    const response = await request(server, 'POST', '/api/games', {
      title: 'Test Game',
      status: 'currently-playing',
      notes: ''
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.title).toBe('Test Game');
    expect(response.body.status).toBe('currently-playing');
    expect(response.body.notes).toBe('');
  });

  test('changes a game status', async () => {
    const response = await request(server, 'PATCH', '/api/games/1/status', {
      status: 'want-to-play'
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('want-to-play');
  });
});
