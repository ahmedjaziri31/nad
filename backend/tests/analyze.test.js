// Import Supertest to simulate HTTP requests
const request = require('supertest');
// Import Node.js file system module
const fs = require('fs');
// Import Node.js path module
const path = require('path');
// Import the Express app to test
const app = require('../server'); // adapte le chemin selon ton projet

// Import axios for HTTP requests (to be mocked)
const axios = require('axios');
// Mock axios to control its behavior in tests
jest.mock('axios');

// Mock the response of axios.post (simulate Ollama API call)
axios.post.mockResolvedValue({
  data: {
    description: "Une image décrite pour le test"
  }
});

// Group of tests for the /analyze API endpoint (image description)
describe('Tests API /analyze - décrire image', () => {

  // Test case 1: Send image by file path
  test('Cas 1 - Envoi par chemin', async () => {
    const filePath = path.join(__dirname, 'fixtures', 'image.png');
    const res = await request(app)
      .post('/analyze')
      .field('action', 'decrire')
      .attach('file', filePath);

    // Check that the response status is 200 (OK)
    expect(res.status).toBe(200);
    // Check that the response content type is text/plain
    expect(res.headers['content-type']).toMatch(/text\/plain/);

  });

  // Test case 2: Send image as a buffer
  test('Cas 2 - Envoi via getContent (buffer)', async () => {
    const fileBuffer = fs.readFileSync(path.join(__dirname, 'fixtures', 'image.png'));
    const res = await request(app)
      .post('/analyze')
      .field('action', 'decrire')
      .attach('file', fileBuffer, 'image.png');

    // Check that the response status is 200 (OK)
    expect(res.status).toBe(200);
  });

  // Test case 3: Send image as base64-encoded content
  test('Cas 3 - Envoi du contenu brut (base64)', async () => {
    const fileBuffer = fs.readFileSync(path.join(__dirname, 'fixtures', 'image.png'));
    const base64Data = fileBuffer.toString('base64');
    const tempPath = path.join(__dirname, 'fixtures', 'temp_image.png');
    // Write the base64-decoded image to a temporary file
    fs.writeFileSync(tempPath, Buffer.from(base64Data, 'base64'));

    const res = await request(app)
      .post('/analyze')
      .field('action', 'decrire')
      .attach('file', tempPath);

    // Check that the response status is 200 (OK)
    expect(res.status).toBe(200);

    // Clean up the temporary file
    fs.unlinkSync(tempPath);
  });

});
