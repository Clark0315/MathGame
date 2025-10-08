/**
 * 遊戲邏輯單元測試
 */

import {
  GameState,
  QuestionGenerator,
  GestureDetector,
  AudioController
} from './gameLogic.js';

describe('GameState', () => {
  let gameState;

  beforeEach(() => {
    gameState = new GameState();
  });

  test('應該初始化為預設值', () => {
    expect(gameState.score).toBe(0);
    expect(gameState.correctCount).toBe(0);
    expect(gameState.wrongCount).toBe(0);
    expect(gameState.totalQuestions).toBe(0);
    expect(gameState.difficulty).toBe('normal');
  });

  test('應該能設定難度', () => {
    gameState.setDifficulty('easy');
    expect(gameState.difficulty).toBe('easy');

    gameState.setDifficulty('hard');
    expect(gameState.difficulty).toBe('hard');
  });

  test('應該拒絕無效的難度設定', () => {
    gameState.setDifficulty('invalid');
    expect(gameState.difficulty).toBe('normal'); // 保持原值
  });

  test('答對應該增加分數和答對次數', () => {
    const questionData = {
      num1: 5,
      num2: 3,
      operator: '+',
      answer: 8,
      userAnswer: 8
    };

    gameState.recordAnswer(true, questionData);

    expect(gameState.score).toBe(10);
    expect(gameState.correctCount).toBe(1);
    expect(gameState.wrongCount).toBe(0);
    expect(gameState.totalQuestions).toBe(1);
    expect(gameState.history.length).toBe(1);
  });

  test('答錯應該增加答錯次數', () => {
    const questionData = {
      num1: 5,
      num2: 3,
      operator: '+',
      answer: 8,
      userAnswer: 7
    };

    gameState.recordAnswer(false, questionData);

    expect(gameState.score).toBe(0);
    expect(gameState.correctCount).toBe(0);
    expect(gameState.wrongCount).toBe(1);
    expect(gameState.totalQuestions).toBe(1);
  });

  test('重置應該清空所有狀態', () => {
    gameState.score = 100;
    gameState.correctCount = 10;
    gameState.reset();

    expect(gameState.score).toBe(0);
    expect(gameState.correctCount).toBe(0);
    expect(gameState.history.length).toBe(0);
  });
});

describe('QuestionGenerator', () => {
  test('應該返回正確的數字範圍', () => {
    expect(QuestionGenerator.getNumberRange('easy')).toEqual({
      minNum: 0,
      maxNum: 10
    });

    expect(QuestionGenerator.getNumberRange('normal')).toEqual({
      minNum: 0,
      maxNum: 19
    });

    expect(QuestionGenerator.getNumberRange('hard')).toEqual({
      minNum: 10,
      maxNum: 99
    });
  });

  test('湊十題目應該答案為 10', () => {
    const question = QuestionGenerator.generateMake10Question();

    expect(question.answer).toBe(10);
    expect(question.operator).toBe('+');
    expect(question.num1 + question.num2).toBe(10);
    expect(question.num1).toBeGreaterThanOrEqual(0);
    expect(question.num1).toBeLessThanOrEqual(10);
  });

  test('一般題目應該在指定範圍內', () => {
    const question = QuestionGenerator.generateRegularQuestion('easy');

    expect(question.num1).toBeGreaterThanOrEqual(0);
    expect(question.num1).toBeLessThanOrEqual(10);
    expect(question.num2).toBeGreaterThanOrEqual(0);
    expect(question.num2).toBeLessThanOrEqual(10);
  });

  test('減法題目答案應該為正數', () => {
    for (let i = 0; i < 100; i++) {
      const question = QuestionGenerator.generateRegularQuestion('normal');
      if (question.operator === '-') {
        expect(question.answer).toBeGreaterThanOrEqual(0);
      }
    }
  });

  test('加法題目答案應該正確', () => {
    const question = QuestionGenerator.generateRegularQuestion('easy');
    if (question.operator === '+') {
      expect(question.answer).toBe(question.num1 + question.num2);
    }
  });

  test('應該生成 4 個選項', () => {
    const options = QuestionGenerator.generateOptions(10);

    expect(options.length).toBe(4);
    expect(options).toContain(10);
  });

  test('選項應該不重複', () => {
    const options = QuestionGenerator.generateOptions(10);
    const uniqueOptions = [...new Set(options)];

    expect(options.length).toBe(uniqueOptions.length);
  });

  test('選項應該都是正數', () => {
    const options = QuestionGenerator.generateOptions(10);

    options.forEach(option => {
      expect(option).toBeGreaterThanOrEqual(0);
    });
  });

  test('完整題目應該包含所有必要資訊', () => {
    const question = QuestionGenerator.generateQuestion('normal');

    expect(question).toHaveProperty('num1');
    expect(question).toHaveProperty('num2');
    expect(question).toHaveProperty('operator');
    expect(question).toHaveProperty('answer');
    expect(question).toHaveProperty('question');
    expect(question).toHaveProperty('options');
    expect(question.options.length).toBe(4);
  });

  test('檢查答案功能應該正確', () => {
    expect(QuestionGenerator.checkAnswer(5, 5)).toBe(true);
    expect(QuestionGenerator.checkAnswer(5, 6)).toBe(false);
    expect(QuestionGenerator.checkAnswer(0, 0)).toBe(true);
  });
});

describe('GestureDetector', () => {
  test('手指在按鈕範圍內應該返回 true', () => {
    const fingerPos = { x: 0.5, y: 0.5 }; // 鏡像後：x=0.5 螢幕中央
    const buttonRect = {
      left: window.innerWidth * 0.4,
      right: window.innerWidth * 0.6,
      top: window.innerHeight * 0.4,
      bottom: window.innerHeight * 0.6
    };

    const result = GestureDetector.isFingerOnButton(fingerPos, buttonRect);
    expect(result).toBe(true);
  });

  test('手指在按鈕外應該返回 false', () => {
    const fingerPos = { x: 0.1, y: 0.1 };
    const buttonRect = {
      left: window.innerWidth * 0.4,
      right: window.innerWidth * 0.6,
      top: window.innerHeight * 0.4,
      bottom: window.innerHeight * 0.6
    };

    const result = GestureDetector.isFingerOnButton(fingerPos, buttonRect);
    expect(result).toBe(false);
  });

  test('手指靠近左邊界應該返回 true', () => {
    const fingerPos = { x: 0.05, y: 0.5 };
    expect(GestureDetector.isNearBoundary(fingerPos, 0.15)).toBe(true);
  });

  test('手指靠近右邊界應該返回 true', () => {
    const fingerPos = { x: 0.95, y: 0.5 };
    expect(GestureDetector.isNearBoundary(fingerPos, 0.15)).toBe(true);
  });

  test('手指靠近上邊界應該返回 true', () => {
    const fingerPos = { x: 0.5, y: 0.05 };
    expect(GestureDetector.isNearBoundary(fingerPos, 0.15)).toBe(true);
  });

  test('手指靠近下邊界應該返回 true', () => {
    const fingerPos = { x: 0.5, y: 0.95 };
    expect(GestureDetector.isNearBoundary(fingerPos, 0.15)).toBe(true);
  });

  test('手指在中間區域應該返回 false', () => {
    const fingerPos = { x: 0.5, y: 0.5 };
    expect(GestureDetector.isNearBoundary(fingerPos, 0.15)).toBe(false);
  });
});

describe('AudioController', () => {
  let audioController;

  beforeEach(() => {
    audioController = new AudioController();
  });

  test('應該成功初始化', () => {
    expect(audioController).toBeDefined();
  });

  test('播放音效不應該拋出錯誤', () => {
    expect(() => {
      audioController.playCorrectSound();
    }).not.toThrow();

    expect(() => {
      audioController.playWrongSound();
    }).not.toThrow();
  });

  test('沒有 AudioContext 時應該安靜失敗', () => {
    audioController.audioContext = null;
    expect(() => {
      audioController.playCorrectSound();
    }).not.toThrow();
  });
});

describe('Integration Tests', () => {
  test('完整遊戲流程', () => {
    const gameState = new GameState();
    gameState.setDifficulty('easy');

    // 生成題目
    const question = QuestionGenerator.generateQuestion('easy');

    // 假設答對
    const isCorrect = QuestionGenerator.checkAnswer(
      question.answer,
      question.answer
    );
    expect(isCorrect).toBe(true);

    // 記錄答題
    gameState.recordAnswer(isCorrect, question);

    expect(gameState.score).toBe(10);
    expect(gameState.correctCount).toBe(1);
    expect(gameState.totalQuestions).toBe(1);
  });

  test('多次答題統計應該正確', () => {
    const gameState = new GameState();

    // 答對 5 題
    for (let i = 0; i < 5; i++) {
      gameState.recordAnswer(true, { question: `Q${i}` });
    }

    // 答錯 3 題
    for (let i = 0; i < 3; i++) {
      gameState.recordAnswer(false, { question: `Q${i}` });
    }

    expect(gameState.correctCount).toBe(5);
    expect(gameState.wrongCount).toBe(3);
    expect(gameState.totalQuestions).toBe(8);
    expect(gameState.score).toBe(50);
    expect(gameState.history.length).toBe(8);
  });
});
