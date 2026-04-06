        // O'yin holati
        let board = ['', '', '', '', '', '', '', '', ''];
        let currentPlayer = 'X';
        let gameOver = false;
        let winner = null;
        let gameMode = 'two_player'; // 'two_player' yoki 'vs_computer'

        // DOM elementlari
        const boardElement = document.getElementById('board');
        const currentTurnSpan = document.getElementById('currentTurn');
        const gameStatusDiv = document.getElementById('gameStatus');
        const resetBtn = document.getElementById('resetBtn');
        const twoPlayerBtn = document.getElementById('twoPlayerBtn');
        const vsComputerBtn = document.getElementById('vsComputerBtn');
        const toast = document.getElementById('toast');

        function showToast(message, isError = false) {
            toast.textContent = message;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 2500);
        }

        // G'olibni tekshirish
        function checkWinner(boardState) {
            const winningCombinations = [
                [0, 1, 2], [3, 4, 5], [6, 7, 8],  // Qatorlar
                [0, 3, 6], [1, 4, 7], [2, 5, 8],  // Ustunlar
                [0, 4, 8], [2, 4, 6]              // Diagonallar
            ];
            
            for (let combo of winningCombinations) {
                if (boardState[combo[0]] && 
                    boardState[combo[0]] === boardState[combo[1]] && 
                    boardState[combo[1]] === boardState[combo[2]]) {
                    return boardState[combo[0]];
                }
            }
            
            if (boardState.every(cell => cell !== '')) {
                return 'tie';
            }
            return null;
        }

        // O'yin holatini yangilash
        function updateGameStatus() {
            if (gameOver) {
                if (winner === 'tie') {
                    gameStatusDiv.innerHTML = `
                        <div class="winner-message">
                            <i class="fas fa-handshake"></i> Durang! Hech kim yutmadi.
                        </div>
                    `;
                } else {
                    gameStatusDiv.innerHTML = `
                        <div class="winner-message">
                            <i class="fas fa-trophy"></i> G'olib: ${winner}!
                        </div>
                    `;
                }
            } else {
                gameStatusDiv.innerHTML = `
                    <div class="turn-indicator">
                        Navbat: <span style="color: ${currentPlayer === 'X' ? '#3b82f6' : '#ec4899'}">${currentPlayer}</span>
                    </div>
                `;
            }
        }

        // O'yin taxtasini chizish
        function renderBoard() {
            boardElement.innerHTML = '';
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                if (board[i] === 'X') {
                    cell.classList.add('X');
                    cell.innerHTML = '<i class="fas fa-times"></i>';
                } else if (board[i] === 'O') {
                    cell.classList.add('O');
                    cell.innerHTML = '<i class="far fa-circle"></i>';
                } else {
                    cell.innerHTML = '';
                }
                
                if (gameOver || board[i] !== '') {
                    cell.classList.add('disabled');
                }
                
                cell.addEventListener('click', (function(index) {
                    return function() { makeMove(index); };
                })(i));
                
                boardElement.appendChild(cell);
            }
        }

        // Harakat qilish
        function makeMove(position) {
            // Agar o'yin tugagan bo'lsa
            if (gameOver) {
                showToast("O'yin tugagan! Yangi o'yin boshlang.");
                return;
            }
            
            // Agar joy band bo'lsa
            if (board[position] !== '') {
                showToast("Bu joy allaqachon band!");
                return;
            }
            
            // Harakatni qo'yish
            board[position] = currentPlayer;
            renderBoard();
            
            // G'olibni tekshirish
            const result = checkWinner(board);
            if (result) {
                gameOver = true;
                winner = result;
                updateGameStatus();
                renderBoard();
                
                if (winner === 'tie') {
                    showToast("Durang!");
                } else {
                    showToast(`G'olib: ${winner}! 🎉`);
                }
                return;
            }
            
            // O'yinchini almashtirish
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            updateGameStatus();
            
            // Kompyuterga qarshi rejimda va kompyuter navbati bo'lsa
            if (gameMode === 'vs_computer' && !gameOver && currentPlayer === 'O') {
                setTimeout(() => computerMove(), 300);
            }
        }

        // Kompyuterning harakati (aqlli AI)
        function computerMove() {
            if (gameOver) return;
            
            let movePosition = null;
            
            // 1. G'alaba qozonish imkoniyati
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    const testBoard = [...board];
                    testBoard[i] = 'O';
                    if (checkWinner(testBoard) === 'O') {
                        movePosition = i;
                        break;
                    }
                }
            }
            
            // 2. X ni to'sish
            if (movePosition === null) {
                for (let i = 0; i < 9; i++) {
                    if (board[i] === '') {
                        const testBoard = [...board];
                        testBoard[i] = 'X';
                        if (checkWinner(testBoard) === 'X') {
                            movePosition = i;
                            break;
                        }
                    }
                }
            }
            
            // 3. Markazni olish
            if (movePosition === null && board[4] === '') {
                movePosition = 4;
            }
            
            // 4. Burchaklarni olish
            if (movePosition === null) {
                const corners = [0, 2, 6, 8];
                const availableCorners = corners.filter(i => board[i] === '');
                if (availableCorners.length > 0) {
                    movePosition = availableCorners[Math.floor(Math.random() * availableCorners.length)];
                }
            }
            
            // 5. Tasodifiy bo'sh joy
            if (movePosition === null) {
                const available = [];
                for (let i = 0; i < 9; i++) {
                    if (board[i] === '') available.push(i);
                }
                if (available.length > 0) {
                    movePosition = available[Math.floor(Math.random() * available.length)];
                }
            }
            
            if (movePosition !== null) {
                board[movePosition] = 'O';
                renderBoard();
                
                const result = checkWinner(board);
                if (result) {
                    gameOver = true;
                    winner = result;
                    updateGameStatus();
                    if (winner === 'tie') {
                        showToast("Durang!");
                    } else {
                        showToast(`G'olib: ${winner}! 🎉`);
                    }
                    return;
                }
                
                currentPlayer = 'X';
                updateGameStatus();
            }
        }

        // O'yinni qayta tiklash
        function resetGame() {
            board = ['', '', '', '', '', '', '', '', ''];
            currentPlayer = 'X';
            gameOver = false;
            winner = null;
            renderBoard();
            updateGameStatus();
            showToast("Yangi o'yin boshlandi!");
        }

        // Rejimni o'zgartirish
        function setGameMode(mode) {
            gameMode = mode;
            resetGame();
            
            if (mode === 'two_player') {
                twoPlayerBtn.classList.add('active');
                vsComputerBtn.classList.remove('active');
                showToast("2 o'yinchi rejimiga o'tildi");
            } else {
                twoPlayerBtn.classList.remove('active');
                vsComputerBtn.classList.add('active');
                showToast("Kompyuterga qarshi rejimiga o'tildi");
            }
        }

        // Event listenerlar
        resetBtn.addEventListener('click', resetGame);
        twoPlayerBtn.addEventListener('click', () => setGameMode('two_player'));
        vsComputerBtn.addEventListener('click', () => setGameMode('vs_computer'));

        // O'yinni boshlash
        renderBoard();