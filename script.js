// --- CONFIGURACIÓN DE ELEMENTOS ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreSpan = document.getElementById('current-score');
const speedSpan = document.getElementById('current-speed');
const speedUpBtn = document.getElementById('speed-up');
const speedDownBtn = document.getElementById('speed-down');

// --- CARGA DE IMÁGENES ---
const controlesImg = new Image();
controlesImg.src = 'controles.png'; // Asegúrate de que el archivo se llame así

// --- AJUSTES DE DISEÑO ---
const gridSize = 20;
const titleBarHeight = 35; // Espacio para la barra azul de arriba
const tileCountX = canvas.width / gridSize;
// Calculamos el área jugable restando la barra de título
const tileCountY = Math.floor((canvas.height - titleBarHeight) / gridSize);

// --- ESTADO DEL JUEGO ---
let score = 0;
let speed = 5;
let snake = [];
let food = { x: 0, y: 0 };
let dx = 1; // Empezamos moviendo a la derecha
let dy = 0;
let gameInterval;
let isGameOver = false;

// --- FUNCIONES PRINCIPALES ---

function initGame() {
    score = 0;
    if (scoreSpan) scoreSpan.textContent = score;

    // Posición inicial de la serpiente (cuerpo de 3 partes)
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    dx = 1;
    dy = 0;
    isGameOver = false;

    placeFood();
    updateGameSpeed(); // Esto arranca el bucle
}

function placeFood() {
    // Generamos coordenadas enteras dentro del área jugable
    food.x = Math.floor(Math.random() * tileCountX);
    food.y = Math.floor(Math.random() * tileCountY);

    // Evitar que la manzana aparezca dentro del cuerpo de la serpiente
    for (let part of snake) {
        if (part.x === food.x && part.y === food.y) {
            return placeFood();
        }
    }
}

function moveSnake() {
    // Nueva cabeza
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Añadir cabeza al principio
    snake.unshift(head);

    // ¿Ha comido la manzana?
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreSpan.textContent = score;
        placeFood();
    } else {
        // Si no come, eliminamos el último trozo para simular movimiento
        snake.pop();
    }
}

function checkGameOver() {
    const head = snake[0];

    // Chocar con paredes
    if (head.x < 0 || head.x >= tileCountX || head.y < 0 || head.y >= tileCountY) {
        return true;
    }

    // Chocar con su propio cuerpo
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    return false;
}

function draw() {
    // 1. Limpiar fondo (Área de juego negra)
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Dibujar Barra de Título (Azul XP)
    ctx.fillStyle = '#0055ff';
    ctx.fillRect(0, 0, canvas.width, titleBarHeight);

    // Texto "Snake"
    ctx.fillStyle = 'white';
    ctx.font = 'bold 14px Tahoma, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('Snake', 12, titleBarHeight / 2);

    // 3. Dibujar tus botones (controles.png)
    if (controlesImg.complete) {
        // Los posicionamos a la derecha de la barra azul
        ctx.drawImage(controlesImg, canvas.width - 95, 5, 90, 25);
    }

    // --- DIBUJO CON OFFSET (Para no tapar la barra azul) ---
    const offset = titleBarHeight;

    // 4. Dibujar Manzana (Roja y redonda)
    ctx.fillStyle = 'red';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + offset + gridSize/2,
        gridSize/2 - 2, 0, Math.PI * 2
    );
    ctx.fill();

    // 5. Dibujar Serpiente (Verde brillante)
    snake.forEach((part, index) => {
        ctx.fillStyle = (index === 0) ? '#00FF00' : '#00CC00'; // Cabeza más clara
        ctx.fillRect(
            part.x * gridSize + 1,
            part.y * gridSize + offset + 1,
            gridSize - 2,
            gridSize - 2
        );
    });
}

function gameLoop() {
    if (isGameOver) return;

    moveSnake();

    if (checkGameOver()) {
        isGameOver = true;
        alert("¡GAME OVER! Puntuación: " + score);
        initGame();
        return;
    }

    draw();
}

function updateGameSpeed() {
    if (speedSpan) speedSpan.textContent = speed;
    if (gameInterval) clearInterval(gameInterval);

    // El intervalo se reduce conforme sube la velocidad (más rápido)
    const ms = 200 - (speed * 15);
    gameInterval = setInterval(gameLoop, ms);
}

// --- EVENTOS DE CONTROL ---

window.addEventListener('keydown', e => {
    // Evitar que la serpiente se de la vuelta sobre sí misma
    if (e.key === 'ArrowUp' && dy === 0) { dx = 0; dy = -1; }
    if (e.key === 'ArrowDown' && dy === 0) { dx = 0; dy = 1; }
    if (e.key === 'ArrowLeft' && dx === 0) { dx = -1; dy = 0; }
    if (e.key === 'ArrowRight' && dx === 0) { dx = 1; dy = 0; }
});

speedUpBtn.onclick = () => {
    if (speed < 10) { speed++; updateGameSpeed(); }
};

speedDownBtn.onclick = () => {
    if (speed > 1) { speed--; updateGameSpeed(); }
};

// Arrancar cuando la imagen esté lista
controlesImg.onload = () => {
    draw();
};

// Iniciar lógica
initGame();
