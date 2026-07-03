const { createCanvas, registerFont, loadImage } = require('canvas');
const fs = require('fs');
const emojiRegex = require('emoji-regex');
const regex = emojiRegex();
// ===== INPUT =====
let text;

try {
  text = JSON.parse(process.argv[2]);
} catch {
  text = (process.argv[2] || "Hello 😎\nWorld")
    .replace(/\\n/g, '\n');
}
// ===== FONT =====
registerFont('/usr/share/fonts/truetype/montserrat/Montserrat-ExtraBold.ttf', {
  family: 'TitleFont',
});
// ===== CANVAS =====
const canvas = createCanvas(1080, 655);
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.textAlign = 'left'; // important for manual layout
ctx.textBaseline = 'middle';
ctx.font = `60px "TitleFont"`;
ctx.lineWidth = 10;          // thickness of outline
ctx.strokeStyle = '#000000';
ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
ctx.shadowBlur = 4;
ctx.shadowOffsetX = 0;
ctx.shadowOffsetY = 0;
ctx.lineJoin = 'round';
// ===== TEXT =====
const lines = text.split('\n');
const lineHeight = 80;
async function draw() {
  const bottomOffset = 120; // adjust this (distance from bottom)
  let y = canvas.height - bottomOffset - (lines.length - 1) * lineHeight;
  for (const line of lines) {
    // measure full width (approx, emojis handled separately)
    const approxWidth = ctx.measureText(line).width;
    let cursorX = canvas.width / 2 - approxWidth / 2;
    let lastIndex = 0;
    for (const match of line.matchAll(regex)) {
      const emoji = match[0];
      const index = match.index;
      // draw text before emoji
      const textPart = line.slice(lastIndex, index);
      ctx.strokeText(textPart, cursorX, y);
      ctx.fillText(textPart, cursorX, y);
      cursorX += ctx.measureText(textPart).width;
      // emoji → codepoint
      const code = Array.from(emoji)
        .map(c => c.codePointAt(0).toString(16))
        .join('-');
      const url = `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/${code}.png`;
      try {
        const img = await loadImage(url);
        ctx.drawImage(img, cursorX, y - 32, 64, 64);
        cursorX += 64;
      } catch (e) {
        // fallback
        ctx.strokeText(emoji, cursorX, y);
        ctx.fillText(emoji, cursorX, y);
        cursorX += ctx.measureText(emoji).width;
      }
      lastIndex = index + emoji.length;
    }
    // remaining text
    const rest = line.slice(lastIndex);
    ctx.strokeText(rest, cursorX, y);
    ctx.fillText(rest, cursorX, y);
    y += lineHeight;
  }
  const outputPath = './title.png';
  fs.writeFileSync(outputPath, canvas.toBuffer('image/png'));
  console.log('saved:', outputPath);
}
// ✅ IMPORTANT: actually run it
draw().catch(console.error);