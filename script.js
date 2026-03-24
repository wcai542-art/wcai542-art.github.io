const BOARD_SIZE = 15;
let boardState = []; // 0: clear, 1: black, 2: white
let currentPlayer = 1; // 1 represents black, 2 represents white
let gameOver = false;
let lastMoveCell = null;

const boardElement = document.getElementById('board');
const gameStatusElement = document.getElementById('game-status');
const restartBtn = document.getElementById('restart-btn');

// 星位座標，五子棋的五個黑點 (對應 15x15 棋盤)
const starPoints = [
    [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
];

function isStarPoint(r, c) {
    return starPoints.some(point => point[0] === r && point[1] === c);
}

// 初始化遊戲資料與介面
function initGame() {
    boardState = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
    currentPlayer = 1;
    gameOver = false;
    lastMoveCell = null;
    
    updateStatusText();
    renderBoard();
}

// 建立並繪製棋盤 DOM
function renderBoard() {
    boardElement.innerHTML = '';
    boardElement.className = 'board turn-black';

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            // 加入邊緣 class 以繪製不會凸出的半線條
            if (r === 0) cell.classList.add('top');
            if (r === BOARD_SIZE - 1) cell.classList.add('bottom');
            if (c === 0) cell.classList.add('left');
            if (c === BOARD_SIZE - 1) cell.classList.add('right');

            // 標示棋盤上的五個星位
            if (isStarPoint(r, c)) cell.classList.add('star-point');

            // 生成十字線
            const crossH = document.createElement('div');
            crossH.className = 'cross-h';
            const crossV = document.createElement('div');
            crossV.className = 'cross-v';

            // 棋子元素 (隱形，落子後才變更屬性)
            const piece = document.createElement('div');
            piece.className = 'piece';

            cell.appendChild(crossH);
            cell.appendChild(crossV);
            cell.appendChild(piece);

            // 綁定點擊事件
            cell.addEventListener('click', () => handleCellClick(r, c, cell));

            boardElement.appendChild(cell);
        }
    }
}

// 應對玩家落子點擊
function handleCellClick(r, c, cellElement) {
    // 若遊戲結束，或此處已有棋子，則無效
    if (gameOver || boardState[r][c] !== 0) return;

    // 紀錄內部狀態
    boardState[r][c] = currentPlayer;

    // 清除上一次落點的提示框
    if (lastMoveCell) {
        lastMoveCell.classList.remove('last-move');
    }

    // 更新介面格子的呈現，並加上「最新落子」效果
    cellElement.classList.add(currentPlayer === 1 ? 'black' : 'white');
    cellElement.classList.add('last-move');
    lastMoveCell = cellElement;

    // 驗證是否有人連五獲勝
    if (checkWin(r, c, currentPlayer)) {
        gameOver = true;
        showWin(currentPlayer);
        boardElement.className = 'board'; // 移除 hover 的狀態指標避免遊戲結束後有殘影
        return;
    }

    // 驗證是否滿盤平手
    if (checkDraw()) {
        gameOver = true;
        showDraw();
        boardElement.className = 'board';
        return;
    }

    // 交換玩家並更新介面
    currentPlayer = 3 - currentPlayer; // 數學方法：自1變2、由2變1
    updateStatusText();
    
    // 更新棋盤 Class 改變預覽落子的顏色
    boardElement.className = currentPlayer === 1 ? 'board turn-black' : 'board turn-white';
}

// 勝負判定演算法 (偵測八個方向的各種連線)
function checkWin(r, c, player) {
    // 橫向、縱向、反斜線、正斜線 (每項含相對應的正負方向)
    const directions = [
        [[0, 1], [0, -1]],  // 行
        [[1, 0], [-1, 0]],  // 列
        [[1, 1], [-1, -1]], // 左上對右下 \
        [[1, -1], [-1, 1]]  // 右上對左下 /
    ];

    for (let dirPair of directions) {
        let count = 1; // 已計算本次落子為第 1 顆
        
        // 分別往成對的正反方向探測
        for (let dir of dirPair) {
            let dr = dir[0];
            let dc = dir[1];
            let nr = r + dr;
            let nc = c + dc;
            
            // 計算連續同色棋子個數
            while (
                nr >= 0 && nr < BOARD_SIZE && 
                nc >= 0 && nc < BOARD_SIZE && 
                boardState[nr][nc] === player
            ) {
                count++;
                nr += dr;
                nc += dc;
            }
        }
        
        if (count >= 5) {
            return true; // 任一方向達五顆則獲勝
        }
    }
    
    return false;
}

// 判定和局 (版面均被填滿)
function checkDraw() {
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (boardState[r][c] === 0) return false;
        }
    }
    return true;
}

function updateStatusText() {
    gameStatusElement.innerHTML = `目前輪到：<span id="current-player" class="${currentPlayer === 1 ? 'black-turn' : 'white-turn'}">${currentPlayer === 1 ? '黑子' : '白子'}</span>`;
}

function showWin(player) {
    const winnerText = player === 1 ? '黑子' : '白子';
    gameStatusElement.innerHTML = `<span class="winner-text">🎉 遊戲結束！${winnerText} 獲勝！</span>`;
}

function showDraw() {
    gameStatusElement.innerHTML = `<span class="winner-text">🤝 遊戲結束！平局！</span>`;
}

// 綁定重新開始事件按鈕
restartBtn.addEventListener('click', initGame);

// 網頁載入後即初始化五子棋盤
window.onload = initGame;
