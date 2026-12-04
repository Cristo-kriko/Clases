
const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");

const marcador = document.getElementById("puntos");
const marcadorVidas = document.getElementById("vidas");

// JUGADOR

let x = 400;
let y = 250;
let radio = 15;
let velocidad = 4;

// MOVIMIENTO

let teclas = {};

// CURSOR

let mouseX = 400;
let mouseY = 250;

// DISPAROS

let balas = [];

// ENEMIGOS

let enemigos = [];



// PUNTUACION Y VIDAS

let puntos = 0;
let vidas = 3;
let contador = 0;
let gameOver = false;

// REGISTRAR TECLAS

document.addEventListener("keydown", function(event) {
    teclas[event.key.toLowerCase()] = true;

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(event.key.toLowerCase())
    ) {
        event.preventDefault();
    }

    if (event.key.toLowerCase() === "r" && gameOver) {
        reiniciar();
    }
});

document.addEventListener("keyup", function(event) {
    teclas[event.key.toLowerCase()] = false;
});

// REGISTRAR POSICION DEL MOUSE

canvas.addEventListener("mousemove", function(event) {
    const escalaX = canvas.width / canvas.clientWidth;
    const escalaY = canvas.height / canvas.clientHeight;

    mouseX = event.offsetX * escalaX;
    mouseY = event.offsetY * escalaY;
});

// DISPARAR

canvas.addEventListener("click", function() {
    if (gameOver) return;

    let angulo = Math.atan2(mouseY - y, mouseX - x);

    balas.push({
        x: x,
        y: y,
        velocidadX: Math.cos(angulo) * 7,
        velocidadY: Math.sin(angulo) * 7
    });
});

// CREAR ENEMIGOS

function crearEnemigo() {
    let lado = Math.floor(Math.random() * 4);

    let ex;
    let ey;

    if (lado === 0) {
        ex = Math.random() * canvas.width;
        ey = 0;
    } else if (lado === 1) {
        ex = canvas.width;
        ey = Math.random() * canvas.height;
    } else if (lado === 2) {
        ex = Math.random() * canvas.width;
        ey = canvas.height;
    } else {
        ex = 0;
        ey = Math.random() * canvas.height;
    }

    enemigos.push({
        x: ex,
        y: ey,
        radio: 16,
        velocidad: 1.2
    });
}

// DIBUJAR JUGADOR

function dibujarJugador() {
    let angulo = Math.atan2(mouseY - y, mouseX - x);

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(angulo);

    ctx.fillStyle = "#00e5ff";

    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-14, -13);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-14, 13);
    ctx.closePath();

    ctx.fill();

    ctx.restore();
}

// DIBUJAR BALAS

function dibujarBalas() {
    for (let i = balas.length - 1; i >= 0; i--) {

        let bala = balas[i];

        bala.x += bala.velocidadX;
        bala.y += bala.velocidadY;

        ctx.beginPath();
        ctx.arc(bala.x, bala.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffff00";
        ctx.fill();

        // ELIMINAR BALAS FUERA DEL CANVAS

        if (
            bala.x < 0 ||
            bala.x > canvas.width ||
            bala.y < 0 ||
            bala.y > canvas.height
        ) {
            balas.splice(i, 1);
        }
    }
}

// DIBUJAR ENEMIGOS

function dibujarEnemigos() {
    for (let i = enemigos.length - 1; i >= 0; i--) {

        let enemigo = enemigos[i];

        let dx = x - enemigo.x;
        let dy = y - enemigo.y;

        let distancia = Math.sqrt(dx * dx + dy * dy);

        enemigo.x += (dx / distancia) * enemigo.velocidad;
        enemigo.y += (dy / distancia) * enemigo.velocidad;

        // DIBUJAR ENEMIGO

        ctx.beginPath();
        ctx.arc(
            enemigo.x,
            enemigo.y,
            enemigo.radio,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ff3344";
        ctx.fill();

        // COLISION CON EL JUGADOR

        if (distancia < radio + enemigo.radio) {
            enemigos.splice(i, 1);
            vidas--;

            marcadorVidas.textContent = vidas;

            if (vidas <= 0) {
                gameOver = true;
            }

            continue;
        }

        // COLISION CON LAS BALAS

        for (let j = balas.length - 1; j >= 0; j--) {

            let bala = balas[j];

            let distanciaBala = Math.sqrt(
                (bala.x - enemigo.x) ** 2 +
                (bala.y - enemigo.y) ** 2
            );

            if (distanciaBala < enemigo.radio + 5) {
                enemigos.splice(i, 1);
                balas.splice(j, 1);

                puntos += 10;
                marcador.textContent = puntos;

                break;
            }
        }
    }
}

// MOVIMIENTO DEL JUGADOR

function moverJugador() {

    if (teclas["w"] || teclas["arrowup"]) {
        y -= velocidad;
    }

    if (teclas["s"] || teclas["arrowdown"]) {
        y += velocidad;
    }

    if (teclas["a"] || teclas["arrowleft"]) {
        x -= velocidad;
    }

    if (teclas["d"] || teclas["arrowright"]) {
        x += velocidad;
    }

    // EVITAR SALIR DEL ESCENARIO

    x = Math.max(radio, Math.min(canvas.width - radio, x));
    y = Math.max(radio, Math.min(canvas.height - radio, y));
}

// REINICIAR JUEGO

function reiniciar() {
    x = 400;
    y = 250;

    balas = [];
    enemigos = [];

    puntos = 0;
    vidas = 3;
    contador = 0;

    gameOver = false;

    marcador.textContent = puntos;
    marcadorVidas.textContent = vidas;
}

// ANIMACION PRINCIPAL

function animar() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // DIBUJAR CUADRICULA

    ctx.strokeStyle = "#252d36";
    ctx.lineWidth = 1;

    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }

    for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    if (!gameOver) {

        moverJugador();

        contador++;

        if (contador >= 70) {
            crearEnemigo();
            contador = 0;
        }

        dibujarBalas();
        dibujarEnemigos();
        dibujarJugador();

    } else {

        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "40px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2, 220);

        ctx.font = "20px Arial";
        ctx.fillText("Presiona R para reiniciar", canvas.width / 2, 270);
    }

    requestAnimationFrame(animar);
}

animar();
