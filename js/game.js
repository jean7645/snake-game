const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gridSize = 20;
const canvasSize = 700;

let snake, direction, food, score, level, barriers, gameInterval;
const maxLevel = 5;

// Imagen de la manzana
const appleImg = new Image();
appleImg.src = "https://img.icons8.com/color/48/apple.png";
let appleLoaded = false;
appleImg.onload = () => { appleLoaded = true; };

// Imagen de roca para las barreras
const rockImg = new Image();
rockImg.src = "https://img.icons8.com/color/48/rock.png";
let rockLoaded = false;
rockImg.onload = () => { rockLoaded = true; };

// Imagen de textura para el cuerpo del snake
const snakeBodyImg = new Image();
snakeBodyImg.src = "https://i.ibb.co/qxF0BdC/snake-texture.png"; // textura escamas
let snakeBodyLoaded = false;
snakeBodyImg.onload = () => { snakeBodyLoaded = true; };

// Modal
const modal = document.getElementById("gameOverModal");
const finalScoreEl = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

// Reiniciar juego
function initGame() {
  snake = [{ x: 200, y: 200 }];
  direction = { x: gridSize, y: 0 };
  food = generateFood();
  score = 0;
  level = 1;
  barriers = []; // vacío en nivel 1
  generateBarriers();

  document.getElementById("score").textContent = "Puntaje: 0";
  document.getElementById("level").textContent = "Nivel: 1";
  
  modal.style.display = "none";

  if (gameInterval) clearInterval(gameInterval);
  gameInterval = setInterval(gameLoop, 250);
}

function generateFood() {
  return {
    x: Math.floor(Math.random() * (canvasSize / gridSize)) * gridSize,
    y: Math.floor(Math.random() * (canvasSize / gridSize)) * gridSize
  };
}

// Generar barreras SOLO desde nivel 2
function generateBarriers() {
  barriers = [];
  if (level >= 2) {
    for (let i = 0; i < level * 5; i++) {
      barriers.push({
        x: Math.floor(Math.random() * (canvasSize / gridSize)) * gridSize,
        y: Math.floor(Math.random() * (canvasSize / gridSize)) * gridSize
      });
    }
  }
}

function gameLoop() {
  moveSnake();

  if (checkCollisions()) {
    clearInterval(gameInterval);
    finalScoreEl.textContent = "Puntaje final: " + score;
    modal.style.display = "flex"; // mostrar modal
    return;
  }

  if (eatFood()) {
    food = generateFood();
    score++;
    document.getElementById("score").textContent = "Puntaje: " + score;

    if (score % 5 === 0 && level < maxLevel) {
      level++;
      document.getElementById("level").textContent = "Nivel: " + level;
      generateBarriers();
    }
  }

  draw();
}

function moveSnake() {
  let head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  // "Portal": atravesar límites
  if (head.x < 0) head.x = canvasSize - gridSize;
  if (head.x >= canvasSize) head.x = 0;
  if (head.y < 0) head.y = canvasSize - gridSize;
  if (head.y >= canvasSize) head.y = 0;

  snake.unshift(head);
  snake.pop();
}

function eatFood() {
  if (snake[0].x === food.x && snake[0].y === food.y) {
    snake.push({});
    return true;
  }
  return false;
}

function checkCollisions() {
  const head = snake[0];

  // Colisión con su cuerpo
  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) return true;
  }

  // Colisión con barreras
  for (const b of barriers) {
    if (head.x === b.x && head.y === b.y) return true;
  }

  return false;
}

function drawSnake() {
  for (let i = 0; i < snake.length; i++) {
    const segment = snake[i];

    if (i === 0) {
      // ===== CABEZA ESPECIAL =====
      ctx.fillStyle = "darkgreen";
      ctx.beginPath();
      ctx.arc(segment.x + gridSize / 2, segment.y + gridSize / 2, gridSize / 2, 0, Math.PI * 2);
      ctx.fill();

      // Ojos
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(segment.x + gridSize / 3, segment.y + gridSize / 3, 3, 0, Math.PI * 2);
      ctx.arc(segment.x + 2 * gridSize / 3, segment.y + gridSize / 3, 3, 0, Math.PI * 2);
      ctx.fill();

      // Pupilas
      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.arc(segment.x + gridSize / 3, segment.y + gridSize / 3, 1.5, 0, Math.PI * 2);
      ctx.arc(segment.x + 2 * gridSize / 3, segment.y + gridSize / 3, 1.5, 0, Math.PI * 2);
      ctx.fill();

    } else {
      // ===== CUERPO CON TEXTURA =====
      if (snakeBodyLoaded) {
        ctx.drawImage(snakeBodyImg, segment.x, segment.y, gridSize, gridSize);
      } else {
        ctx.fillStyle = "green";
        ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
      }
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvasSize, canvasSize);

  // Snake
  drawSnake();

  // Comida
  if (appleLoaded) {
    ctx.drawImage(appleImg, food.x, food.y, gridSize, gridSize);
  } else {
    ctx.fillStyle = 'red';
    ctx.fillRect(food.x, food.y, gridSize, gridSize);
  }

  // Barreras (solo si nivel >= 2)
  if (level >= 2) {
    if (rockLoaded) {
      for (const b of barriers) {
        ctx.drawImage(rockImg, b.x, b.y, gridSize, gridSize);
      }
    } else {
      ctx.fillStyle = 'gray';
      for (const b of barriers) {
        ctx.fillRect(b.x, b.y, gridSize, gridSize);
      }
    }
  }
}

// Controles
document.addEventListener('keydown', (event) => {
  if ((event.key === 'ArrowUp' || event.key === 'w') && direction.y === 0)
    direction = { x: 0, y: -gridSize };
  else if ((event.key === 'ArrowDown' || event.key === 's') && direction.y === 0)
    direction = { x: 0, y: gridSize };
  else if ((event.key === 'ArrowLeft' || event.key === 'a') && direction.x === 0)
    direction = { x: -gridSize, y: 0 };
  else if ((event.key === 'ArrowRight' || event.key === 'd') && direction.x === 0)
    direction = { x: gridSize, y: 0 };
});

// Botón tema claro/oscuro
const body = document.body;
document.getElementById("themeToggle").addEventListener("click", () => {
  if (body.classList.contains("dark")) {
    body.classList.remove("dark");
    body.classList.add("light");
  } else {
    body.classList.remove("light");
    body.classList.add("dark");
  }
});

// Botón reiniciar
restartBtn.addEventListener("click", () => {
  initGame();
});

// Iniciar juego
initGame();
