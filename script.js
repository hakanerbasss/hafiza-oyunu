// Emojiler
const EMOJIS = [
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
    '🐨', '🐯', '🦁', '🐮', '🦄', '🐧', '🐸', '🐵',
    '🦋', '🐙', '🦑', '🐠', '🐡', '🐳', '🐬', '🦈'
];

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let score = 0;
let timer = null;
let seconds = 0;
let isLocked = false;
let firstFlip = true;

const gameGrid = document.getElementById('gameGrid');
const timerDisplay = document.getElementById('timer');
const movesDisplay = document.getElementById('moves');
const scoreDisplay = document.getElementById('score');
const difficultySelect = document.getElementById('difficulty');
const winModal = document.getElementById('winModal');
const winMessage = document.getElementById('winMessage');

// Zorluk ayarları
function getGridConfig(difficulty) {
    switch(difficulty) {
        case 'easy': return { cols: 4, rows: 3, pairs: 6 };
        case 'medium': return { cols: 4, rows: 4, pairs: 8 };
        case 'hard': return { cols: 6, rows: 4, pairs: 12 };
        default: return { cols: 4, rows: 4, pairs: 8 };
    }
}

// Kartları karıştır (Fisher-Yates)
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Oyunu başlat
function startGame() {
    // Sıfırla
    clearInterval(timer);
    timer = null;
    seconds = 0;
    moves = 0;
    score = 0;
    matchedPairs = 0;
    flippedCards = [];
    isLocked = false;
    firstFlip = true;
    
    timerDisplay.textContent = '00:00';
    movesDisplay.textContent = '0';
    scoreDisplay.textContent = '0';
    winModal.style.display = 'none';
    
    const difficulty = difficultySelect.value;
    const config = getGridConfig(difficulty);
    
    // Kartları oluştur
    const selectedEmojis = shuffle([...EMOJIS]).slice(0, config.pairs);
    cards = shuffle([...selectedEmojis, ...selectedEmojis]);
    
    // Grid'i ayarla
    gameGrid.style.gridTemplateColumns = `repeat(${config.cols}, 1fr)`;
    gameGrid.innerHTML = '';
    
    // Kartları yerleştir
    cards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;
        card.dataset.emoji = emoji;
        
        const content = document.createElement('span');
        content.className = 'card-content';
        content.textContent = emoji;
        
        card.appendChild(content);
        card.addEventListener('click', () => flipCard(card));
        gameGrid.appendChild(card);
    });
    
    // Kazanma modal'ını kapat
    const closeBtn = document.querySelector('.close');
    closeBtn.onclick = () => winModal.style.display = 'none';
    window.onclick = (e) => {
        if (e.target === winModal) winModal.style.display = 'none';
    };
}

// Kartı çevir
function flipCard(card) {
    if (isLocked) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;
    if (flippedCards.length >= 2) return;
    
    // İlk hamlede zamanlayıcıyı başlat
    if (firstFlip) {
        firstFlip = false;
        timer = setInterval(updateTimer, 1000);
    }
    
    card.classList.add('flipped');
    flippedCards.push(card);
    
    if (flippedCards.length === 2) {
        moves++;
        movesDisplay.textContent = moves;
        checkMatch();
    }
}

// Eşleşme kontrolü
function checkMatch() {
    isLocked = true;
    
    const [card1, card2] = flippedCards;
    const emoji1 = card1.dataset.emoji;
    const emoji2 = card2.dataset.emoji;
    
    if (emoji1 === emoji2) {
        // Eşleşme var
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.classList.add('matched');
            card2.classList.add('matched');
            
            matchedPairs++;
            score += calculateScore();
            scoreDisplay.textContent = score;
            
            flippedCards = [];
            isLocked = false;
            
            // Kazanma kontrolü
            if (matchedPairs === cards.length / 2) {
                gameWon();
            }
        }, 500);
    } else {
        // Eşleşme yok
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
            isLocked = false;
        }, 1000);
    }
}

// Skor hesapla
function calculateScore() {
    const difficulty = difficultySelect.value;
    const basePoints = { easy: 100, medium: 150, hard: 200 };
    const timeBonus = Math.max(0, 100 - seconds);
    return basePoints[difficulty] + timeBonus;
}

// Zamanlayıcı
function updateTimer() {
    seconds++;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Oyun kazanıldı
function gameWon() {
    clearInterval(timer);
    const difficulty = difficultySelect.value;
    const difficultyNames = { easy: 'Kolay 😊', medium: 'Orta 😐', hard: 'Zor 😈' };
    
    const totalScore = score;
    const finalTime = timerDisplay.textContent;
    
    winMessage.innerHTML = `
        🎯 Zorluk: ${difficultyNames[difficulty]}<br>
        ⏱️ Süre: ${finalTime}<br>
        🎯 Hamle: ${moves}<br>
        🏆 Toplam Skor: ${totalScore}
    `;
    
    winModal.style.display = 'flex';
}

// Sayfa yüklendiğinde oyunu başlat
document.addEventListener('DOMContentLoaded', startGame);
