const holes = document.querySelectorAll('.hole');
const scoreBoard = document.getElementById('score');
const levelBoard = document.getElementById('level');
const timerBoard = document.getElementById('timer');
const levelGoalBoard = document.getElementById('level-goal');
const startBtn = document.getElementById('startBtn');
const hammer = document.getElementById('hammer');
const bonkSound = document.getElementById('bonkSound');
const bgm = document.getElementById('bgm');
const bombSound = document.getElementById('bombSound');
const starSound = document.getElementById('starSound');
const jackpotSound = document.getElementById('jackpotSound');
const specialSound = document.getElementById('specialSound');
const scoreChangeDisplay = document.getElementById('score-change');

let lastHole;
let timeUp = false;
let isJackpotActive = false;
let peepTimeout;

let score = 0;
let level = 1;
let moleSpeed = 1200;
let bombChance = 0.15;
let starChance = 0;
let jackpotChance = 0.05;
let specialMoleChance = 0;
let timeBonusChance = 0;
let time = 120;
let countdown;

function randomTime(min, max) {
  return Math.round(Math.random() * (max - min) + min);
}

function randomHole(holes) {
  const idx = Math.floor(Math.random() * holes.length);
  const hole = holes[idx];
  if (hole === lastHole) {
    return randomHole(holes);
  }
  lastHole = hole;
  return hole;
}

function peep() {
  if (timeUp) return;

  const time = randomTime(moleSpeed * 0.5, moleSpeed);
  const hole = randomHole(holes);
  
  const mole = hole.querySelector('.mole');
  const bomb = hole.querySelector('.bomb');
  const star = hole.querySelector('.star');
  const jackpotStar = hole.querySelector('.jackpot-star');
  const specialMole = hole.querySelector('.special-mole');
  const timeBonus = hole.querySelector('.time-bonus');

  mole.classList.remove('up');
  bomb.classList.remove('up');
  star.classList.remove('up');
  jackpotStar.classList.remove('up');
  specialMole.classList.remove('up');
  timeBonus.classList.remove('up');

  if (level >= 7 && Math.random() < timeBonusChance) {
      timeBonus.classList.add('up');
  } else if (level >= 9 && Math.random() < specialMoleChance) {
      specialMole.classList.add('up');
  } else if (level >= 5 && Math.random() < jackpotChance) {
    jackpotStar.classList.add('up');
  } else if (level >= 5 && Math.random() < starChance) {
    star.classList.add('up');
  } else if (Math.random() < bombChance) {
    bomb.classList.add('up');
  } else {
    mole.classList.add('up');
  }

  peepTimeout = setTimeout(() => {
    mole.classList.remove('up');
    bomb.classList.remove('up');
    star.classList.remove('up');
    jackpotStar.classList.remove('up');
    specialMole.classList.remove('up');
    timeBonus.classList.remove('up');
    peep();
  }, time);
}

function displayMessage(text, duration) {
  const gameMessage = document.getElementById('game-message');
  gameMessage.querySelector('h2').textContent = text;
  gameMessage.classList.remove('hidden');
  gameMessage.classList.add('visible');
  
  setTimeout(() => {
    gameMessage.classList.remove('visible');
  }, duration);
}

function updateScoreChangeDisplay(amount) {
    scoreChangeDisplay.textContent = (amount > 0 ? "+" : "") + amount;
    scoreChangeDisplay.classList.remove('positive', 'negative');
    if (amount > 0) {
        scoreChangeDisplay.classList.add('positive');
    } else if (amount < 0) {
        scoreChangeDisplay.classList.add('negative');
    }
    scoreChangeDisplay.style.opacity = 1;
    setTimeout(() => {
        scoreChangeDisplay.style.opacity = 0;
    }, 1500);
}

function startLevel() {
  time = 120;
  timerBoard.textContent = `時間: ${time}`;
  
  countdown = setInterval(() => {
    time--;
    timerBoard.textContent = `時間: ${time}`;
    if (time <= 0) {
      stopLevel();
      displayMessage(`遊戲結束！你的分數是：${score}，未能完成關卡目標`, 3000);
      startBtn.disabled = false;
      bgm.pause();
    }
  }, 1000);
}

function stopLevel() {
  clearInterval(countdown);
  timeUp = true;
  holes.forEach(hole => {
    hole.querySelector('.mole').classList.remove('up');
    hole.querySelector('.bomb').classList.remove('up');
    hole.querySelector('.star').classList.remove('up');
    hole.querySelector('.jackpot-star').classList.remove('up');
    hole.querySelector('.special-mole').classList.remove('up');
    hole.querySelector('.time-bonus').classList.remove('up');
  });
}

function getScoreGoal(currentLevel) {
    if (currentLevel <= 7) {
        return 5 * Math.pow(2, currentLevel - 1);
    } else {
        // 第 8 關起，目標分數 = 第 7 關目標 + (當前關卡 - 7) * 300
        const level7Goal = 5 * Math.pow(2, 6); // 5 * 64 = 320
        return level7Goal + (currentLevel - 7) * 300;
    }
}

function startGame() {
  score = 0;
  level = 1;
  moleSpeed = 1200;
  bombChance = 0.15;
  starChance = 0;
  jackpotChance = 0.05;
  specialMoleChance = 0;
  timeBonusChance = 0;
  timeUp = false;
  isJackpotActive = false;
  scoreBoard.textContent = "分數: 0";
  levelBoard.textContent = "關卡: 1";
  levelGoalBoard.textContent = `目標: ${getScoreGoal(level)}`;
  startBtn.disabled = true;
  peep();
  startLevel();
  bgm.play();
}

function checkLevelUp() {
  const scoreGoal = getScoreGoal(level);

  if (score >= scoreGoal && level < 50) {
    level++;
    
    displayMessage(`關卡 ${level}`, 2000);
    score = 0; 

    levelBoard.textContent = `關卡: ${level}`;
    scoreBoard.textContent = `分數: ${score}`;
    levelGoalBoard.textContent = `目標: ${getScoreGoal(level)}`;
    
    if (level >= 10) {
        moleSpeed = Math.max(200, moleSpeed - 50); 
    }

    if (level < 5) {
        bombChance += 0.05;
    } else {
        starChance = Math.min(0.2, starChance + 0.05);
        bombChance = Math.min(0.8, bombChance + 0.03);
    }
    
    if (level === 10) {
        bombChance = 0.6; 
    }
    
    if (level >= 6) {
      jackpotChance = Math.min(0.1, jackpotChance + 0.01);
    }

    if (level >= 7) {
        timeBonusChance = Math.min(0.15, timeBonusChance + 0.01);
    }

    if (level >= 9) {
        specialMoleChance = Math.min(0.2, specialMoleChance + 0.01);
    }
    
    stopLevel();
    startLevel();
    
    timeUp = false;
    peep();
    bgm.currentTime = 0;
    bgm.play();
    
  } else if (score >= scoreGoal && level === 50) {
      displayMessage("恭喜你！你已經完成了所有 50 個關卡！", 3000);
      stopLevel();
      startBtn.disabled = false;
      bgm.pause();
  }
}

function bonk(e) {
  const targetElement = e.target.closest('.mole') || e.target.closest('.bomb') || e.target.closest('.star') || e.target.closest('.jackpot-star') || e.target.closest('.special-mole') || e.target.closest('.time-bonus');
  if (!targetElement || !targetElement.classList.contains('up')) return;
  if (isJackpotActive && !targetElement.classList.contains('mole')) return;

  if (targetElement.classList.contains('mole')) {
    const moleImg = targetElement.querySelector('img');
    moleImg.src = "pet_head_bonked.png";
    score++;
    updateScoreChangeDisplay(1);
    bonkSound.currentTime = 0;
    bonkSound.play();
    
    targetElement.classList.remove('up');
    
    setTimeout(() => {
      moleImg.src = "pet_head_normal.png";
    }, 1000);
    
  } else if (targetElement.classList.contains('bomb')) {
    score -= 5;
    updateScoreChangeDisplay(-5);
    bombSound.currentTime = 0;
    bombSound.play();
    
    targetElement.classList.remove('up');
  } else if (targetElement.classList.contains('star')) {
    score += 5;
    updateScoreChangeDisplay(5);
    starSound.currentTime = 0;
    starSound.play();
    
    targetElement.classList.remove('up');
  } else if (targetElement.classList.contains('jackpot-star')) {
    score += 50;
    updateScoreChangeDisplay(50);
    jackpotSound.currentTime = 0;
    jackpotSound.play();
    
    targetElement.classList.remove('up');
  } else if (targetElement.classList.contains('special-mole')) {
    score += 200;
    updateScoreChangeDisplay(200);
    specialSound.currentTime = 0;
    specialSound.play();
    
    targetElement.classList.remove('up');
  } else if (targetElement.classList.contains('time-bonus')) {
    time += 20;
    timerBoard.textContent = `時間: ${time}`;
    updateScoreChangeDisplay("+20s");
    targetElement.classList.remove('up');
  }
  
  scoreBoard.textContent = `分數: ${score}`;
  const scoreGoal = getScoreGoal(level);
  if (score >= scoreGoal) {
    checkLevelUp();
  }
}

document.addEventListener('touchstart', e => {
  const touch = e.touches[0];
  hammer.style.left = (touch.pageX - 40) + "px";
  hammer.style.top = (touch.pageY - 40) + "px";
  hammer.style.display = "block";
  hammer.classList.add('active');
  
  bonk(e);
  
  setTimeout(() => hammer.classList.remove('active'), 200);
});

document.addEventListener('touchend', e => {
  hammer.style.display = "none";
});

startBtn.addEventListener('click', startGame);