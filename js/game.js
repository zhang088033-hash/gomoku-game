/**
 * game.js — 五子棋游戏主逻辑
 * 负责棋盘绘制、落子处理、悔棋、胜负判断
 */

// ── 游戏常量 ─────────────────────────────────────────
const BOARD_SIZE = 15;                                    // 棋盘线数（15×15）
const CELL_SIZE  = 40;                                    // 每格像素尺寸
const PADDING    = 30;                                    // 棋盘四边留白
const PIECE_RADIUS = 17;                                  // 棋子半径
const CANVAS_SIZE = (BOARD_SIZE - 1) * CELL_SIZE + PADDING * 2; // 画布总尺寸

// 玩家标识常量
const PLAYER = { BLACK: 1, WHITE: 2 };

// 星位坐标（天元 + 八星）
const STAR_POINTS = [
  [3, 3], [3, 7], [3, 11],
  [7, 3], [7, 7], [7, 11],
  [11, 3], [11, 7], [11, 11],
];

// ── 游戏状态 ─────────────────────────────────────────
let board         = [];              // 棋盘二维数组，0=空，1=黑，2=白
let currentPlayer = PLAYER.BLACK;    // 当前落子方
let gameOver      = false;           // 游戏是否已结束
let history       = [];              // 落子历史，用于悔棋

// ── DOM 元素引用 ──────────────────────────────────────
const canvas          = document.getElementById('game-board');
const ctx             = canvas.getContext('2d');
const statusText      = document.getElementById('status-text');
const blackIndicator  = document.getElementById('black-indicator');
const whiteIndicator  = document.getElementById('white-indicator');
const btnRestart      = document.getElementById('btn-restart');
const btnUndo         = document.getElementById('btn-undo');
const winModal        = document.getElementById('win-modal');
const modalIcon       = document.getElementById('modal-icon');
const modalMessage    = document.getElementById('modal-message');
const btnModalRestart = document.getElementById('btn-modal-restart');
const modalBackdrop   = document.getElementById('modal-backdrop');

// ── 初始化游戏 ────────────────────────────────────────
const initGame = () => {
  // 设置画布尺寸（支持高 DPI 屏幕）
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = CANVAS_SIZE * dpr;
  canvas.height = CANVAS_SIZE * dpr;
  canvas.style.width = CANVAS_SIZE + 'px';
  canvas.style.height = CANVAS_SIZE + 'px';
  ctx.scale(dpr, dpr);

  // 重置棋盘为全空
  board = Array.from({ length: BOARD_SIZE }, () => new Array(BOARD_SIZE).fill(0));

  // 重置游戏状态
  currentPlayer = PLAYER.BLACK;
  gameOver      = false;
  history       = [];

  drawBoard();
  updateStatus();
};

// ── 绘制完整棋盘 ──────────────────────────────────────
const drawBoard = () => {
  // 清空画布
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 填充棋盘底色
  ctx.fillStyle = '#D4A843';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 绘制网格线
  ctx.strokeStyle = '#7A5C1E';
  ctx.lineWidth   = 1;

  for (let i = 0; i < BOARD_SIZE; i++) {
    const pos = PADDING + i * CELL_SIZE;

    // 横线：从最左交叉点到最右
    ctx.beginPath();
    ctx.moveTo(PADDING, pos);
    ctx.lineTo(PADDING + (BOARD_SIZE - 1) * CELL_SIZE, pos);
    ctx.stroke();

    // 竖线：从最上交叉点到最下
    ctx.beginPath();
    ctx.moveTo(pos, PADDING);
    ctx.lineTo(pos, PADDING + (BOARD_SIZE - 1) * CELL_SIZE);
    ctx.stroke();
  }

  // 绘制星位实心圆点
  drawStarPoints();

  // 重绘棋盘上所有已有棋子
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] !== 0) {
        drawPiece(row, col, board[row][col]);
      }
    }
  }

  // 高亮最后一手落子位置
  if (history.length > 0) {
    const { row, col } = history[history.length - 1];
    drawLastMoveMarker(row, col);
  }
};

// 绘制星位小圆点
const drawStarPoints = () => {
  ctx.fillStyle = '#7A5C1E';
  STAR_POINTS.forEach(([row, col]) => {
    const x = PADDING + col * CELL_SIZE;
    const y = PADDING + row * CELL_SIZE;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
};

// 绘制单个棋子（带渐变立体感）
const drawPiece = (row, col, player) => {
  const x = PADDING + col * CELL_SIZE;
  const y = PADDING + row * CELL_SIZE;

  // 径向渐变：高光偏左上，营造球面立体效果
  const gradient = ctx.createRadialGradient(
    x - PIECE_RADIUS * 0.35, y - PIECE_RADIUS * 0.35, PIECE_RADIUS * 0.1,
    x, y, PIECE_RADIUS
  );

  if (player === PLAYER.BLACK) {
    // 黑棋：深黑色
    gradient.addColorStop(0, '#777');
    gradient.addColorStop(1, '#111');
  } else {
    // 白棋：亮白色
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#aaaaaa');
  }

  // 绘制棋子主体
  ctx.beginPath();
  ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  // 棋子轮廓线
  ctx.strokeStyle = player === PLAYER.BLACK ? '#000' : '#999';
  ctx.lineWidth   = 1;
  ctx.stroke();
};

// 在最后一手落子位置画红色小十字标记
const drawLastMoveMarker = (row, col) => {
  const x    = PADDING + col * CELL_SIZE;
  const y    = PADDING + row * CELL_SIZE;
  const size = 5; // 十字臂长

  ctx.strokeStyle = '#FF3B30';
  ctx.lineWidth   = 1.5;

  // 横臂
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.stroke();

  // 竖臂
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
};

// ── 落子处理 ──────────────────────────────────────────
const handleClick = (e) => {
  // 游戏已结束则不响应点击
  if (gameOver) return;

  const rect   = canvas.getBoundingClientRect();
  // 适配画布 CSS 缩放，将点击坐标映射回画布逻辑坐标
  const scaleX = canvas.width  / rect.width / (window.devicePixelRatio || 1);
  const scaleY = canvas.height / rect.height / (window.devicePixelRatio || 1);

  // 支持触摸事件
  const clientX = e.clientX || (e.touches && e.touches[0].clientX);
  const clientY = e.clientY || (e.touches && e.touches[0].clientY);

  const pixelX = (clientX - rect.left) * scaleX;
  const pixelY = (clientY - rect.top)  * scaleY;

  // 将像素坐标换算为棋盘行列（四舍五入到最近交叉点）
  const col = Math.round((pixelX - PADDING) / CELL_SIZE);
  const row = Math.round((pixelY - PADDING) / CELL_SIZE);

  // 越界检查
  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;

  // 该交叉点已有棋子，不可落子
  if (board[row][col] !== 0) return;

  // 落子并记录历史
  board[row][col] = currentPlayer;
  history.push({ row, col, player: currentPlayer });

  drawBoard();

  // 判断当前落子是否形成五连
  if (checkWin(row, col, currentPlayer)) {
    gameOver = true;
    const winnerName = currentPlayer === PLAYER.BLACK ? '黑棋' : '白棋';
    showModal(winnerName, `${winnerName} 连成五子，获得胜利！`);
    return;
  }

  // 判断棋盘已满（平局）
  if (history.length === BOARD_SIZE * BOARD_SIZE) {
    gameOver = true;
    showModal('平局', '棋盘已满，双方平局！');
    return;
  }

  // 切换到另一方
  currentPlayer = currentPlayer === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK;
  updateStatus();
};

// ── 胜负判断 ──────────────────────────────────────────
/**
 * 检查 (row, col) 落子后是否达成五连
 * @param {number} row
 * @param {number} col
 * @param {number} player
 * @returns {boolean}
 */
const checkWin = (row, col, player) => {
  // 四个主方向：横、纵、右斜（↘）、左斜（↙）
  const directions = [
    [0,  1],  // 横向
    [1,  0],  // 纵向
    [1,  1],  // 右斜（↘）
    [1, -1],  // 左斜（↙）
  ];

  return directions.some(([dr, dc]) => {
    // 正方向 + 反方向连子数之和（+1 为落子本身）
    const count = 1
      + countInDirection(row, col,  dr,  dc, player)
      + countInDirection(row, col, -dr, -dc, player);
    return count >= 5;
  });
};

/**
 * 从 (row, col) 沿 (dr, dc) 方向统计连续同色棋子数
 * @param {number} row
 * @param {number} col
 * @param {number} dr 行方向增量
 * @param {number} dc 列方向增量
 * @param {number} player
 * @returns {number}
 */
const countInDirection = (row, col, dr, dc, player) => {
  let count = 0;
  let r = row + dr;
  let c = col + dc;

  // 未越界且颜色相同则继续向前
  while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
    count++;
    r += dr;
    c += dc;
  }

  return count;
};

// ── 悔棋 ─────────────────────────────────────────────
const undoMove = () => {
  // 无历史记录，不可悔棋
  if (history.length === 0) return;

  // 取出最后一步，清除棋盘对应位置
  const { row, col, player } = history.pop();
  board[row][col] = 0;

  // 恢复到上一个落子方
  currentPlayer = player;

  // 如果游戏已结束，悔棋后重新开始游戏
  if (gameOver) {
    gameOver = false;
    hideModal();
  }

  drawBoard();
  updateStatus();
};

// ── 更新状态栏显示 ─────────────────────────────────────
const updateStatus = () => {
  const name = currentPlayer === PLAYER.BLACK ? '黑棋' : '白棋';
  statusText.textContent = `${name} 落子`;

  // 切换当前玩家高亮样式
  blackIndicator.classList.toggle('player-indicator--active', currentPlayer === PLAYER.BLACK);
  whiteIndicator.classList.toggle('player-indicator--active', currentPlayer === PLAYER.WHITE);
};

// ── 弹窗控制 ──────────────────────────────────────────
/**
 * 显示游戏结束弹窗
 * @param {string} winner  '黑棋' | '白棋' | '平局'
 * @param {string} message 弹窗正文
 */
const showModal = (winner, message) => {
  // 根据胜者设置图标样式
  modalIcon.className = 'modal__icon';
  if (winner === '黑棋') {
    modalIcon.classList.add('modal__icon--black');
  } else if (winner === '白棋') {
    modalIcon.classList.add('modal__icon--white');
  } else {
    modalIcon.classList.add('modal__icon--draw');
  }

  modalMessage.textContent = message;
  winModal.removeAttribute('aria-hidden');
  winModal.classList.add('modal--visible');
};

// 隐藏弹窗
const hideModal = () => {
  winModal.setAttribute('aria-hidden', 'true');
  winModal.classList.remove('modal--visible');
};

// ── 事件绑定 ──────────────────────────────────────────

// 棋盘点击落子（支持触摸）
canvas.addEventListener('click', handleClick);
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault(); // 防止触摸时的默认行为
  handleClick(e);
});

// 页面内"重新开始"按钮
btnRestart.addEventListener('click', () => {
  hideModal();
  initGame();
});

// 悔棋按钮
btnUndo.addEventListener('click', undoMove);

// 弹窗内"再来一局"按钮
btnModalRestart.addEventListener('click', () => {
  hideModal();
  initGame();
});

// 点击弹窗遮罩层关闭弹窗（可选交互）
modalBackdrop.addEventListener('click', hideModal);

// ── 启动游戏 ──────────────────────────────────────────
initGame();
