let palette;
let titleText;
let letters = [];
let draggingLetter = null;
let offsetX = 0;
let offsetY = 0;
let fadeAlpha = 0;
let fading = false;
let lastChange = 0;
let interval = 5000;
let t = 0;
let pulse = 1;
let glowShift = 0;
let markOffset = 0;

let titles = ["CASTLE", "ENDGAME", "OPENING", "GAMBIT"];

function setup() {
  createCanvas(windowWidth, windowHeight);
  frameRate(30);
  textFont("Helvetica");
  pickNewPoster(true);
}

function draw() {
  background(0);
  t += 0.02;
  pulse = 1 + 0.02 * sin(t);
  glowShift = sin(t * 0.5) * 50;
  markOffset = sin(t * 1.5) * 10;

  updateDragging(); // smooth floaty drag updates

  // smooth parallax
  let ease = 0.05;
  offsetX += (map(mouseX, 0, width, -30, 30) - offsetX) * ease;
  offsetY += (map(mouseY, 0, height, -20, 20) - offsetY) * ease;

  // gradient background + glow
  setGradient(0, 0, width, height, palette.bg1, palette.bg2);
  noStroke();
  fill(red(palette.bg2), green(palette.bg2), blue(palette.bg2), 40);
  ellipse(width / 2 + offsetX / 3, height / 2 + offsetY / 3 + glowShift, width * 1.5, height * 0.9);

  // draw uneven / floating chessboard
  let boardSize = min(width, height) * 0.65;
  let boardX = (width - boardSize) / 2 + offsetX * 0.7;
  let boardY = (height - boardSize) / 2 + offsetY * 0.6 + 30;
  push();
  translate(width / 2, height / 2 + offsetY * 0.3);
  scale(pulse);
  translate(-width / 2, -height / 2 - offsetY * 0.3);
  drawChessboard(boardX, boardY, boardSize, palette.light, palette.dark);
  pop();

  drawPaperTexture();

  // letters
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(width * 0.1);

  for (let l of letters) {
    push();
    fill(0, 60);
    text(l.char, l.x + 6, l.y + 6);
    fill(255);
    text(l.char, l.x, l.y);
    pop();
  }

  // footer label
  fill(230);
  textSize(width * 0.018);
  text("INTERACTIVE CHESS POSTER", width / 2, height * 0.9);

  drawBrandMark(palette);
  drawGrain(400);

  // corner info
  push();
  fill(240);
  noStroke();
  textAlign(LEFT);
  textStyle(NORMAL);
  let cornerSize = min(width, height) * 0.018;
  textSize(cornerSize);
  let pad = min(width, height) * 0.05;
  let dateString = year() + "." + nf(month(), 2) + "." + nf(day(), 2);
  text("MS", pad, pad);
  text(dateString, pad, pad + cornerSize * 1.2);
  pop();

  //verticla instruction
  push();
  textAlign(CENTER, CENTER);
  textSize(width * 0.014);
  fill(255, 180);
  translate(width * 0.94, height / 2);
  rotate(HALF_PI);
  text("click 'c' to change word", 0, 0);
  pop();

  // fade transitions
  if (fading === true) {
    fadeAlpha += 8;
    fill(255, fadeAlpha);
    rect(0, 0, width, height);
    if (fadeAlpha >= 255) {
      pickNewPoster(false);
      fading = "in";
    }
  } else if (fading === "in") {
    fadeAlpha -= 8;
    fill(255, fadeAlpha);
    rect(0, 0, width, height);
    if (fadeAlpha <= 0) {
      fading = false;
      fadeAlpha = 0;
    }
  }
}

// ------------------ Drag Interaction ------------------

function mousePressed() {
  textAlign(CENTER, CENTER);
  textSize(width * 0.1);

  for (let i = letters.length - 1; i >= 0; i--) {
    let l = letters[i];
    let w = textWidth(l.char);
    let h = width * 0.1;

    if (
      mouseX >= l.x - w / 2 &&
      mouseX <= l.x + w / 2 &&
      mouseY >= l.y - h / 2 &&
      mouseY <= l.y + h / 2
    ) {
      draggingLetter = l;
      draggingLetter.offsetX = mouseX - l.x;
      draggingLetter.offsetY = mouseY - l.y;
      break;
    }
  }
}

function mouseReleased() {
  draggingLetter = null;
}

function updateDragging() {
  if (draggingLetter) {
    let targetX = mouseX - draggingLetter.offsetX;
    let targetY = mouseY - draggingLetter.offsetY;

    // ✨ floaty smooth motion
    draggingLetter.x = lerp(draggingLetter.x, targetX, 0.25);
    draggingLetter.y = lerp(draggingLetter.y, targetY, 0.25);
  }
}

// ------------------ Keyboard ------------------
function keyPressed() {
  if (key === "c" || key === "C") {
    fading = true;
  }
}

// ------------------ Poster Logic ------------------

function pickNewPoster(initial) {
  lastChange = millis();

  const palettes = [
    { light: color(255, 235, 215), dark: color(70, 40, 20), bg1: color(190, 90, 40), bg2: color(255, 235, 215) },
    { light: color(255, 240, 220), dark: color(50, 20, 30), bg1: color(180, 60, 80), bg2: color(255, 240, 220) },
    { light: color(255, 250, 220), dark: color(100, 50, 20), bg1: color(255, 180, 60), bg2: color(255, 250, 220) },
    { light: color(240, 235, 210), dark: color(30, 60, 40), bg1: color(180, 100, 40), bg2: color(240, 235, 210) },
    { light: color(255, 230, 210), dark: color(60, 20, 30), bg1: color(210, 130, 60), bg2: color(255, 230, 210) }
  ];

  palette = random(palettes);
  titleText = initial ? "CASTLE" : random(titles);
  initLetters(titleText);
}

function initLetters(word) {
  letters = [];
  textSize(width * 0.1);
  let wordWidth = textWidth(word);
  let startX = width / 2 - wordWidth / 2;
  let y = height * 0.15;

  for (let i = 0; i < word.length; i++) {
    let charX = startX + textWidth(word.substring(0, i + 1)) - textWidth(word[i]) / 2;
    letters.push({ char: word[i], x: charX, y: y, originalX: charX, originalY: y });
  }
}

// ------------------ Visual Helpers ------------------

function drawChessboard(x, y, size, lightC, darkC) {
  let tiles = 8;
  let tileSize = size / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      fill((r + c) % 2 === 0 ? lightC : darkC);
      rect(x + c * tileSize, y + r * tileSize, tileSize, tileSize);
    }
  }
}

function setGradient(x, y, w, h, c1, c2) {
  noFill();
  for (let i = y; i <= y + h; i++) {
    let inter = map(i, y, y + h, 0, 1);
    stroke(lerpColor(c1, c2, inter));
    line(x, i, x + w, i);
  }
}

function drawBrandMark(palette) {
  let shapeType = random(["circle", "triangle", "square"]);
  let size = width * 0.05;
  let x = random([width * 0.15, width * 0.85]);
  let y = random([height * 0.15, height * 0.85]);
  let c = palette.bg1;

  push();
  drawingContext.shadowBlur = 15;
  drawingContext.shadowColor = color(0, 0, 0, 60);
  noStroke();
  fill(c);

  if (shapeType === "circle") ellipse(x, y + markOffset, size);
  else if (shapeType === "square") {
    rectMode(CENTER);
    rect(x, y + markOffset, size, size, 4);
  } else {
    triangle(
      x, y - size / 1.4 + markOffset,
      x - size / 1.2, y + size / 1.4 + markOffset,
      x + size / 1.2, y + size / 1.4 + markOffset
    );
  }
  pop();
}

function drawGrain(n) {
  for (let i = 0; i < n * n * 0.002; i++) {
    stroke(255, random(5, 15));
    point(random(width), random(height));
  }
}

function drawPaperTexture() {
  push();
  noStroke();
  for (let i = 0; i < 8000; i++) {
    fill(255, random(5, 25));
    ellipse(random(width), random(height), random(0.5, 1.4));
  }
  for (let i = 0; i < 150; i++) {
    stroke(0, map(i, 0, 150, 0, 90));
    noFill();
    rect(i, i, width - 2 * i, height - 2 * i);
  }
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initLetters(titleText);
}