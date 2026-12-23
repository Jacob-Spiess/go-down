let rows = 4;
let cols = 5;
const board = document.getElementById("game");
const transitionText = document.getElementById("transition-text");

const levels = [
  {
    player: { x: 2, y: 3 },
    stone: { x: 2, y: 1 },
    button: { x: 0, y: 3 },
    door: { x: 4, y: 3 },
  },
  {
    rows: 9,
    cols: 5,
    player: { x: 2, y: 6 },
    stones: [
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 3, y: 2 },
      { x: 4, y: 2 },
      { x: 1, y: 3 },
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 0, y: 4 },
      { x: 4, y: 4 },
      { x: 1, y: 5 },
      { x: 2, y: 5 },
      { x: 3, y: 5 },
    ],
    button: { x: 1, y: 7 },
    door: { x: 2, y: 0 },
    walls: [
      "0,0", "1,0", "3,0", "4,0", "0,1", "4,1"
    ],
  },
  {
    rows: 6,
    cols: 9,
    player: { x: 0, y: 4 },
    stones: [
      { x: 2, y: 0 },
      { x: 7, y: 0 },
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 4, y: 1 },
      { x: 5, y: 1 },
      { x: 6, y: 1 },
      { x: 8, y: 1 },
      { x: 2, y: 2 },
      { x: 4, y: 2 },
      { x: 1, y: 3 },
      { x: 3, y: 3 },
      { x: 4, y: 3 },
      { x: 6, y: 3 },
      { x: 8, y: 3 },
      { x: 2, y: 4 },
      { x: 4, y: 4 },
      { x: 6, y: 4 },
      { x: 8, y: 4 },
      { x: 1, y: 5 },
      { x: 3, y: 5 },
      { x: 5, y: 5 },
      { x: 7, y: 5 },
    ],
    button: { x: 7, y: 4 },
    door: { x: 7, y: 2 },
  },
];

const state = {
  levelIndex: 0,
  player: { x: 2, y: 3 },
  stone: { x: 2, y: 1 },
  stones: [{ x: 2, y: 1 }],
  button: { x: 0, y: 3 },
  door: { x: 4, y: 3 },
  buttonActive: false,
  won: false,
  transitioning: false,
};

const walls = new Set();
const tiles = [];

function loadLevel(levelIndex) {
  const level = levels[levelIndex];

  rows = level.rows ?? 4;
  cols = level.cols ?? 5;

  walls.clear();
  if (level.walls) {
    level.walls.forEach((wall) => {
      walls.add(wall);
    });
  }

  state.levelIndex = levelIndex;
  state.player = { ...level.player };
  state.stone = { ...level.stone };
  state.stones = level.stones ? level.stones.map((stone) => ({ ...stone })) : [{ ...level.stone }];
  state.button = { ...level.button };
  state.door = { ...level.door };
  state.buttonActive = false;
  state.won = false;
  state.transitioning = false;

  board.innerHTML = "";
  tiles.length = 0;
  buildBoard();
  updateButtonState();
  render();
}

function buildBoard() {
  board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  board.style.aspectRatio = `${cols} / ${rows}`;

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.dataset.x = x;
      tile.dataset.y = y;
      board.appendChild(tile);
      tiles.push(tile);
    }
  }
}

function isWall(x, y) {
  return walls.has(`${x},${y}`);
}

function canEnter(x, y) {
  if (x < 0 || y < 0 || x >= cols || y >= rows) {
    return false;
  }

  if (isWall(x, y)) {
    return false;
  }

  if (state.won) {
    return false;
  }

  return true;
}

function updateButtonState() {
  const onButton =
    (state.player.x === state.button.x && state.player.y === state.button.y) ||
    state.stones.some((stone) => stone.x === state.button.x && stone.y === state.button.y);

  state.buttonActive = onButton;
}

function checkVictory() {
  if (state.buttonActive && state.player.x === state.door.x && state.player.y === state.door.y) {
    state.won = true;
    triggerLevelTransition();
  }
}

function triggerLevelTransition() {
  if (state.transitioning) {
    return;
  }

  state.transitioning = true;
  board.style.opacity = "0";
  transitionText.classList.remove("hidden");
  transitionText.classList.add("visible");

  window.setTimeout(() => {
    transitionText.classList.remove("visible");
    transitionText.classList.add("hidden");
    board.style.opacity = "0";

    window.setTimeout(() => {
      const nextLevelIndex = state.levelIndex + 1;
      const finalLevelIndex = nextLevelIndex >= levels.length ? 0 : nextLevelIndex;
      loadLevel(finalLevelIndex);
      board.style.opacity = "1";
    }, 350);
  }, 1000);
}

function getTileGlyph(x, y) {
  if (isWall(x, y)) {
    return "";
  }

  if (x === state.player.x && y === state.player.y) {
    return "@";
  }

  const stoneHere = state.stones.some((stone) => stone.x === x && stone.y === y);
  if (stoneHere) {
    return "o";
  }

  if (x === state.door.x && y === state.door.y) {
    return state.buttonActive ? "[*]" : "[]";
  }

  if (x === state.button.x && y === state.button.y) {
    return "x";
  }

  return ".";
}

function render() {
  board.classList.toggle("won", state.won);

  tiles.forEach((tile) => {
    const x = Number(tile.dataset.x);
    const y = Number(tile.dataset.y);
    const classes = ["tile"];

    if (isWall(x, y)) {
      classes.push("wall");
    } else {
      classes.push("ground");
    }

    if (x === state.button.x && y === state.button.y) {
      classes.push(state.buttonActive ? "button-active" : "button");
    }

    if (x === state.door.x && y === state.door.y) {
      classes.push(state.buttonActive ? "door-open" : "door-closed");
    }

    if (state.stones.some((stone) => stone.x === x && stone.y === y)) {
      classes.push("stone");
    }

    if (x === state.player.x && y === state.player.y) {
      classes.push("player");
    }

    tile.className = classes.join(" ");
    tile.textContent = getTileGlyph(x, y);
  });
}

function move(dx, dy) {
  if (state.won) {
    return;
  }

  const nextX = state.player.x + dx;
  const nextY = state.player.y + dy;

  const pushingStone = state.stones.find((stone) => stone.x === nextX && stone.y === nextY);

  if (pushingStone) {
    const stoneX = pushingStone.x + dx;
    const stoneY = pushingStone.y + dy;

    if (
      stoneX === state.door.x && stoneY === state.door.y ||
      !canEnter(stoneX, stoneY) ||
      state.stones.some((stone) => stone.x === stoneX && stone.y === stoneY)
    ) {
      return;
    }

    pushingStone.x = stoneX;
    pushingStone.y = stoneY;
  } else if (!canEnter(nextX, nextY)) {
    return;
  }

  state.player = { x: nextX, y: nextY };
  updateButtonState();
  checkVictory();
  render();
}

function handleKey(event) {
  const key = event.key.toLowerCase();
  const moves = {
    arrowup: [0, -1],
    arrowdown: [0, 1],
    arrowleft: [-1, 0],
    arrowright: [1, 0],
    w: [0, -1],
    s: [0, 1],
    a: [-1, 0],
    d: [1, 0],
  };

  const movePair = moves[key];
  if (!movePair) {
    return;
  }

  event.preventDefault();
  move(...movePair);
}

buildBoard();
loadLevel(0);
window.addEventListener("keydown", handleKey);
