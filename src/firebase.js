/**
 * Firebase 整合模組
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-analytics.js';
import { getDatabase, ref, push, set, get, query, orderByChild, limitToLast } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-database.js';

/**
 * Firebase 配置
 */
const firebaseConfig = {
  apiKey: 'AIzaSyDQEcynRd9t2E_1lvO54SEHXgmpjgfBZgU',
  authDomain: 'mathgame-d7146.firebaseapp.com',
  databaseURL: 'https://mathgame-d7146-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'mathgame-d7146',
  storageBucket: 'mathgame-d7146.firebasestorage.app',
  messagingSenderId: '912297793175',
  appId: '1:912297793175:web:8b0ee8d7f217703828bbd2',
  measurementId: 'G-K5TCRN931B'
};

/**
 * Firebase 資料庫管理類別
 */
export class FirebaseManager {
  constructor() {
    this.app = null;
    this.analytics = null;
    this.database = null;
    this.initialized = false;
  }

  /**
   * 初始化 Firebase
   */
  initialize() {
    try {
      this.app = initializeApp(firebaseConfig);
      this.analytics = getAnalytics(this.app);
      this.database = getDatabase(this.app);
      this.initialized = true;
      console.log('Firebase 初始化成功');
    } catch (error) {
      console.error('Firebase 初始化失敗:', error);
      this.initialized = false;
    }
  }

  /**
   * 儲存使用者答題記錄
   * @param {string} username - 使用者名稱
   * @param {Object} gameData - 遊戲資料
   * @returns {Promise<string>} - 記錄 ID
   */
  async saveGameRecord(username, gameData) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const recordsRef = ref(this.database, 'gameRecords');
      const newRecordRef = push(recordsRef);

      const record = {
        username: username,
        difficulty: gameData.difficulty,
        score: gameData.score,
        correctCount: gameData.correctCount,
        wrongCount: gameData.wrongCount,
        totalQuestions: gameData.totalQuestions,
        accuracy: gameData.totalQuestions > 0
          ? Math.round((gameData.correctCount / gameData.totalQuestions) * 100)
          : 0,
        history: gameData.history || [],
        timestamp: Date.now(),
        dateString: new Date().toLocaleString('zh-TW')
      };

      await set(newRecordRef, record);
      console.log('記錄已儲存:', newRecordRef.key);
      return newRecordRef.key;
    } catch (error) {
      console.error('儲存記錄失敗:', error);
      throw error;
    }
  }

  /**
   * 儲存單一答題記錄
   * @param {string} username - 使用者名稱
   * @param {Object} questionData - 題目資料
   * @returns {Promise<string>} - 記錄 ID
   */
  async saveAnswerRecord(username, questionData) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const answersRef = ref(this.database, `users/${username}/answers`);
      const newAnswerRef = push(answersRef);

      const record = {
        question: questionData.question,
        userAnswer: questionData.userAnswer,
        correctAnswer: questionData.answer,
        isCorrect: questionData.isCorrect,
        attempts: questionData.attempts || 1,
        difficulty: questionData.difficulty || 'normal',
        timestamp: Date.now(),
        dateString: new Date().toLocaleString('zh-TW')
      };

      await set(newAnswerRef, record);
      return newAnswerRef.key;
    } catch (error) {
      console.error('儲存答題記錄失敗:', error);
      throw error;
    }
  }

  /**
   * 更新使用者統計資料
   * @param {string} username - 使用者名稱
   * @param {Object} stats - 統計資料
   * @returns {Promise<void>}
   */
  async updateUserStats(username, stats) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const statsRef = ref(this.database, `users/${username}/stats`);

      // 讀取現有統計
      const snapshot = await get(statsRef);
      const currentStats = snapshot.exists() ? snapshot.val() : {
        totalGames: 0,
        totalScore: 0,
        totalCorrect: 0,
        totalWrong: 0,
        totalQuestions: 0
      };

      // 更新統計
      const updatedStats = {
        totalGames: currentStats.totalGames + 1,
        totalScore: currentStats.totalScore + (stats.score || 0),
        totalCorrect: currentStats.totalCorrect + (stats.correctCount || 0),
        totalWrong: currentStats.totalWrong + (stats.wrongCount || 0),
        totalQuestions: currentStats.totalQuestions + (stats.totalQuestions || 0),
        lastPlayed: Date.now(),
        lastPlayedString: new Date().toLocaleString('zh-TW')
      };

      await set(statsRef, updatedStats);
      console.log('使用者統計已更新:', username);
    } catch (error) {
      console.error('更新統計失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取使用者統計資料
   * @param {string} username - 使用者名稱
   * @returns {Promise<Object>} - 統計資料
   */
  async getUserStats(username) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const statsRef = ref(this.database, `users/${username}/stats`);
      const snapshot = await get(statsRef);

      if (snapshot.exists()) {
        return snapshot.val();
      } else {
        return null;
      }
    } catch (error) {
      console.error('讀取統計失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取排行榜（按答對題數）
   * @param {number} limit - 顯示數量
   * @returns {Promise<Array>} - 排行榜資料
   */
  async getLeaderboard(limit = 10) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const usersRef = ref(this.database, 'users');
      const snapshot = await get(usersRef);

      if (snapshot.exists()) {
        const leaderboard = [];
        snapshot.forEach((userSnapshot) => {
          const username = userSnapshot.key;
          const stats = userSnapshot.val().stats;

          if (stats && stats.totalCorrect > 0) {
            leaderboard.push({
              username: username,
              totalCorrect: stats.totalCorrect || 0,
              totalQuestions: stats.totalQuestions || 0,
              totalScore: stats.totalScore || 0,
              accuracy: stats.totalQuestions > 0
                ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
                : 0,
              lastPlayed: stats.lastPlayedString || ''
            });
          }
        });

        // 按答對題數降序排列
        leaderboard.sort((a, b) => b.totalCorrect - a.totalCorrect);

        // 限制數量
        return leaderboard.slice(0, limit);
      } else {
        return [];
      }
    } catch (error) {
      console.error('讀取排行榜失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取使用者的遊戲記錄
   * @param {string} username - 使用者名稱
   * @param {number} limit - 顯示數量
   * @returns {Promise<Array>} - 遊戲記錄
   */
  async getUserGameRecords(username, limit = 10) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const recordsRef = ref(this.database, 'gameRecords');
      const snapshot = await get(recordsRef);

      if (snapshot.exists()) {
        const records = [];
        snapshot.forEach((recordSnapshot) => {
          const record = recordSnapshot.val();
          if (record.username === username) {
            records.push({
              id: recordSnapshot.key,
              ...record
            });
          }
        });

        // 按時間降序排列
        records.sort((a, b) => b.timestamp - a.timestamp);

        // 限制數量
        return records.slice(0, limit);
      } else {
        return [];
      }
    } catch (error) {
      console.error('讀取遊戲記錄失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取使用者歷史記錄
   * @param {string} username - 使用者名稱
   * @param {number} limit - 顯示數量
   * @returns {Promise<Array>} - 歷史記錄
   */
  async getUserHistory(username, limit = 20) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const answersRef = ref(this.database, `users/${username}/answers`);
      const historyQuery = query(
        answersRef,
        orderByChild('timestamp'),
        limitToLast(limit)
      );

      const snapshot = await get(historyQuery);

      if (snapshot.exists()) {
        const history = [];
        snapshot.forEach((childSnapshot) => {
          history.push({
            id: childSnapshot.key,
            ...childSnapshot.val()
          });
        });
        // 按時間降序排列
        return history.sort((a, b) => b.timestamp - a.timestamp);
      } else {
        return [];
      }
    } catch (error) {
      console.error('讀取歷史記錄失敗:', error);
      throw error;
    }
  }
}

// 建立單例實例
export const firebaseManager = new FirebaseManager();
