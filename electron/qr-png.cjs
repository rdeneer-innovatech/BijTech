// Prompt: the HTML report is missing QR codes.
// Reason: embed portable PNG payment codes without a remote service or external images.
const { deflateSync } = require('node:zlib');
const { makeMatrix } = require('./qr.cjs');

function chunk(type, data) {
  const name = Buffer.from(type);
  let crc = 0xffffffff;
  for (const byte of Buffer.concat([name, data])) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const size = Buffer.alloc(4); size.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4); checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([size, name, data, checksum]);
}

function qrPng(payload) {
  const matrix = makeMatrix(payload);
  const scale = 5, margin = 4, size = (matrix.length + margin * 2) * scale;
  const pixels = Buffer.alloc((size + 1) * size, 255);
  for (let y = 0; y < size; y++) {
    pixels[y * (size + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const row = Math.floor(y / scale) - margin, col = Math.floor(x / scale) - margin;
      if (row >= 0 && col >= 0 && row < matrix.length && col < matrix.length && matrix[row][col]) {
        pixels[y * (size + 1) + x + 1] = 0;
      }
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}
module.exports = { qrPng };
