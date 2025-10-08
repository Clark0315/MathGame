/**
 * 遊戲核心邏輯模組
 */

/**
 * 遊戲狀態管理
 */
export class GameState {
  constructor() {
    this.score = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.totalQuestions = 0;
    this.difficulty = 'normal';
    this.wrongAttempts = 0;
    this.currentQuestion = null;
    this.history = [];
  }

  /**
   * 重置遊戲狀態
   */
  reset() {
    this.score = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.totalQuestions = 0;
    this.wrongAttempts = 0;
    this.currentQuestion = null;
    this.history = [];
  }

  /**
   * 設定難度
   * @param {string} difficulty - 難度等級 (easy, normal, hard)
   */
  setDifficulty(difficulty) {
    if (['easy', 'normal', 'hard'].includes(difficulty)) {
      this.difficulty = difficulty;
    }
  }

  /**
   * 記錄答題結果
   * @param {boolean} isCorrect - 是否答對
   * @param {Object} questionData - 題目資料
   */
  recordAnswer(isCorrect, questionData) {
    if (isCorrect) {
      this.correctCount++;
      this.score += 10;
    } else {
      this.wrongCount++;
    }
    this.totalQuestions++;
    this.history.push({
      ...questionData,
      isCorrect,
      timestamp: new Date().toLocaleString('zh-TW')
    });
  }
}

/**
 * 題目生成器
 */
export class QuestionGenerator {
  /**
   * 根據難度獲取數字範圍
   * @param {string} difficulty - 難度等級
   * @returns {Object} - {minNum, maxNum}
   */
  static getNumberRange(difficulty) {
    const ranges = {
      easy: { minNum: 0, maxNum: 10 },
      normal: { minNum: 0, maxNum: 19 },
      hard: { minNum: 10, maxNum: 99 }
    };
    return ranges[difficulty] || ranges.normal;
  }

  /**
   * 生成湊十題目
   * @returns {Object} - 題目資料
   */
  static generateMake10Question() {
    const possiblePairs = [];
    for (let i = 0; i <= 10; i++) {
      if (10 - i >= 0 && 10 - i <= 10) {
        possiblePairs.push([i, 10 - i]);
      }
    }
    const pair = possiblePairs[Math.floor(Math.random() * possiblePairs.length)];

    return {
      num1: pair[0],
      num2: pair[1],
      operator: '+',
      answer: 10,
      question: `${pair[0]} + ${pair[1]} = ?`
    };
  }

  /**
   * 生成一般題目
   * @param {string} difficulty - 難度等級
   * @returns {Object} - 題目資料
   */
  static generateRegularQuestion(difficulty) {
    const { minNum, maxNum } = this.getNumberRange(difficulty);

    const num1 = Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum;
    const num2 = Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum;
    const operators = ['+', '-'];
    const operator = operators[Math.floor(Math.random() * operators.length)];

    let answer, displayNum1, displayNum2;

    if (operator === '+') {
      displayNum1 = num1;
      displayNum2 = num2;
      answer = num1 + num2;
    } else {
      // 減法確保結果為正數
      if (num1 >= num2) {
        displayNum1 = num1;
        displayNum2 = num2;
        answer = num1 - num2;
      } else {
        displayNum1 = num2;
        displayNum2 = num1;
        answer = num2 - num1;
      }
    }

    return {
      num1: displayNum1,
      num2: displayNum2,
      operator,
      answer,
      question: `${displayNum1} ${operator} ${displayNum2} = ?`
    };
  }

  /**
   * 生成題目（根據難度決定是否生成湊十題目）
   * @param {string} difficulty - 難度等級
   * @returns {Object} - 完整的題目資料（包含選項）
   */
  static generateQuestion(difficulty = 'normal') {
    let questionData;

    // 容易難度：70% 機率出現湊十題目
    if (difficulty === 'easy' && Math.random() < 0.7) {
      questionData = this.generateMake10Question();
    } else {
      questionData = this.generateRegularQuestion(difficulty);
    }

    // 生成選項
    const options = this.generateOptions(questionData.answer);

    return {
      ...questionData,
      options
    };
  }

  /**
   * 生成答案選項（包含正確答案和3個錯誤答案）
   * @param {number} correctAnswer - 正確答案
   * @returns {Array} - 選項陣列
   */
  static generateOptions(correctAnswer) {
    const options = [correctAnswer];

    while (options.length < 4) {
      const offset = Math.floor(Math.random() * 20) - 10;
      const wrongAnswer = correctAnswer + offset;

      // 確保答案為正數且不重複
      if (wrongAnswer >= 0 && !options.includes(wrongAnswer)) {
        options.push(wrongAnswer);
      }
    }

    // 隨機排序
    return options.sort(() => Math.random() - 0.5);
  }

  /**
   * 檢查答案是否正確
   * @param {number} userAnswer - 使用者答案
   * @param {number} correctAnswer - 正確答案
   * @returns {boolean}
   */
  static checkAnswer(userAnswer, correctAnswer) {
    return userAnswer === correctAnswer;
  }
}

/**
 * 手勢偵測工具
 */
export class GestureDetector {
  /**
   * 檢查手指位置是否在按鈕範圍內
   * @param {Object} fingerPos - MediaPipe 手指位置 {x, y}
   * @param {DOMRect} buttonRect - 按鈕的 DOM 矩形
   * @param {number} margin - 容錯範圍（像素）
   * @returns {boolean}
   */
  static isFingerOnButton(fingerPos, buttonRect, margin = 20) {
    // 將 MediaPipe 座標轉換為螢幕座標
    const screenX = (1 - fingerPos.x) * window.innerWidth;
    const screenY = fingerPos.y * window.innerHeight;

    return (
      screenX >= buttonRect.left - margin &&
      screenX <= buttonRect.right + margin &&
      screenY >= buttonRect.top - margin &&
      screenY <= buttonRect.bottom + margin
    );
  }

  /**
   * 檢查手指是否靠近邊界
   * @param {Object} fingerPos - MediaPipe 手指位置 {x, y}
   * @param {number} threshold - 邊界閾值（0.0-1.0）
   * @returns {boolean}
   */
  static isNearBoundary(fingerPos, threshold = 0.15) {
    const { x, y } = fingerPos;
    return (
      x < threshold ||
      x > (1 - threshold) ||
      y < threshold ||
      y > (1 - threshold)
    );
  }
}

/**
 * 音效控制器
 */
export class AudioController {
  constructor() {
    this.audioContext = null;
    this.initAudioContext();
  }

  /**
   * 初始化 Audio Context
   */
  initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  /**
   * 播放音效
   * @param {Object} config - 音效配置 {volume, duration, frequencies, type}
   */
  playSound(config) {
    if (!this.audioContext) return;

    const { volume, duration, frequencies, type } = config;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // 設定音階變化
    frequencies.forEach((freq, index) => {
      const time = this.audioContext.currentTime + (index * duration / frequencies.length);
      oscillator.frequency.setValueAtTime(freq, time);
    });

    oscillator.type = type;
    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  /**
   * 播放答對音效
   */
  playCorrectSound() {
    this.playSound({
      volume: 3.0,
      duration: 0.8,
      frequencies: [523.25, 659.25, 783.99],
      type: 'sine'
    });
  }

  /**
   * 播放答錯音效
   */
  playWrongSound() {
    this.playSound({
      volume: 2.4,
      duration: 0.6,
      frequencies: [300, 200],
      type: 'sawtooth'
    });
  }
}
