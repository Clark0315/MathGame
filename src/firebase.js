/**
 * Firebase 整合模組
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-analytics.js';
import { getDatabase, ref, push, set, get, query, orderByChild, limitToLast, onValue, off, update, remove } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-database.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js';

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
    this.auth = null;
    this.currentUser = null;
    this.initialized = false;
    this.authenticated = false;
  }

  /**
   * 初始化 Firebase
   */
  initialize() {
    try {
      this.app = initializeApp(firebaseConfig);
      this.analytics = getAnalytics(this.app);
      this.database = getDatabase(this.app);
      this.auth = getAuth(this.app);
      this.initialized = true;
      console.log('Firebase 初始化成功');
    } catch (error) {
      console.error('Firebase 初始化失敗:', error);
      this.initialized = false;
    }
  }

  /**
   * 匿名登入
   * @returns {Promise<Object>} - 使用者資訊
   */
  async signInAnonymously() {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const userCredential = await signInAnonymously(this.auth);
      this.currentUser = userCredential.user;
      this.authenticated = true;
      console.log('匿名登入成功:', this.currentUser.uid);
      return this.currentUser;
    } catch (error) {
      console.error('匿名登入失敗:', error);
      this.authenticated = false;
      throw error;
    }
  }

  /**
   * 監聽認證狀態變化
   * @param {Function} callback - 回調函數
   */
  onAuthStateChanged(callback) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    return onAuthStateChanged(this.auth, (user) => {
      this.currentUser = user;
      this.authenticated = !!user;
      callback(user);
    });
  }

  /**
   * 檢查是否已認證
   * @returns {boolean}
   */
  isAuthenticated() {
    return this.authenticated && this.currentUser !== null;
  }

  /**
   * 獲取當前使用者 UID
   * @returns {string|null}
   */
  getCurrentUserUid() {
    return this.currentUser ? this.currentUser.uid : null;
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

    if (!this.isAuthenticated()) {
      throw new Error('使用者未認證');
    }

    try {
      const recordsRef = ref(this.database, 'gameRecords');
      const newRecordRef = push(recordsRef);

      const record = {
        username: username,
        authUid: this.getCurrentUserUid(), // 新增 authUid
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

    if (!this.isAuthenticated()) {
      throw new Error('使用者未認證');
    }

    try {
      // 先確保 users 節點有必要欄位（authUid 和 username）
      const userRef = ref(this.database, `users/${username}`);
      const userSnapshot = await get(userRef);

      if (!userSnapshot.exists() || !userSnapshot.val().authUid) {
        // 如果 users 節點不存在或缺少 authUid，一次性寫入必要欄位
        await update(userRef, {
          authUid: this.getCurrentUserUid(),
          username: username
        });
      }

      // 然後儲存答題記錄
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

    if (!this.isAuthenticated()) {
      throw new Error('使用者未認證');
    }

    try {
      // 先確保 users 節點存在
      const userRef = ref(this.database, `users/${username}`);
      const userSnapshot = await get(userRef);

      if (!userSnapshot.exists() || !userSnapshot.val().authUid) {
        // 如果 users 節點不存在或缺少 authUid，一次性寫入必要欄位
        await update(userRef, {
          authUid: this.getCurrentUserUid(),
          username: username
        });
      }

      // 讀取現有統計
      const statsRef = ref(this.database, `users/${username}/stats`);
      const statsSnapshot = await get(statsRef);
      const currentStats = statsSnapshot.exists() ? statsSnapshot.val() : {
        totalGames: 0,
        totalScore: 0,
        totalCorrect: 0,
        totalWrong: 0,
        totalQuestions: 0
      };

      // 更新統計
      const totalQuestions = currentStats.totalQuestions + (stats.totalQuestions || 0);
      const totalCorrect = currentStats.totalCorrect + (stats.correctCount || 0);

      const updatedStats = {
        totalGames: currentStats.totalGames + 1,
        totalScore: currentStats.totalScore + (stats.score || 0),
        totalCorrect: totalCorrect,
        totalWrong: currentStats.totalWrong + (stats.wrongCount || 0),
        totalQuestions: totalQuestions,
        accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
        lastUpdated: Date.now()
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

  /**
   * ========== 多人對戰功能 ==========
   */

  /**
   * 創建遊戲房間
   * @param {string} hostUsername - 房主名稱
   * @param {string} mode - 遊戲模式 ('battle' 或 'coop')
   * @param {string} difficulty - 難度
   * @returns {Promise<string>} - 房間 ID
   */
  async createRoom(hostUsername, mode, difficulty) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    if (!this.isAuthenticated()) {
      throw new Error('使用者未認證');
    }

    try {
      const roomsRef = ref(this.database, 'rooms');
      const newRoomRef = push(roomsRef);
      const roomId = newRoomRef.key;

      const roomData = {
        roomId: roomId,
        mode: mode, // 'battle' 或 'coop'
        difficulty: difficulty,
        status: 'waiting', // waiting, playing, finished
        host: this.getCurrentUserUid(), // 使用 authUid
        players: {
          [hostUsername]: {
            username: hostUsername,
            score: 0,
            correctCount: 0,
            wrongCount: 0,
            ready: true,
            connected: true
          }
        },
        currentQuestion: null,
        questionNumber: 0,
        totalQuestions: 10,
        currentTurn: mode === 'coop' ? hostUsername : null, // 協作模式才有輪次
        createdAt: Date.now(),
        startedAt: null
      };

      await set(newRoomRef, roomData);
      console.log('房間已創建:', roomId);
      return roomId;
    } catch (error) {
      console.error('創建房間失敗:', error);
      throw error;
    }
  }

  /**
   * 加入遊戲房間
   * @param {string} roomId - 房間 ID
   * @param {string} username - 使用者名稱
   * @returns {Promise<Object>} - 房間資料
   */
  async joinRoom(roomId, username) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const roomRef = ref(this.database, `rooms/${roomId}`);
      const snapshot = await get(roomRef);

      if (!snapshot.exists()) {
        throw new Error('房間不存在');
      }

      const roomData = snapshot.val();

      if (roomData.status !== 'waiting') {
        throw new Error('遊戲已開始，無法加入');
      }

      const playerCount = Object.keys(roomData.players || {}).length;
      if (playerCount >= 2) {
        throw new Error('房間已滿');
      }

      // 加入房間
      await update(ref(this.database, `rooms/${roomId}/players/${username}`), {
        username: username,
        score: 0,
        correctCount: 0,
        wrongCount: 0,
        ready: true,
        connected: true
      });

      console.log('已加入房間:', roomId);
      return roomData;
    } catch (error) {
      console.error('加入房間失敗:', error);
      throw error;
    }
  }

  /**
   * 監聽房間狀態
   * @param {string} roomId - 房間 ID
   * @param {Function} callback - 回調函數
   * @returns {Function} - 取消監聽的函數
   */
  listenToRoom(roomId, callback) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    const roomRef = ref(this.database, `rooms/${roomId}`);
    onValue(roomRef, (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.val());
      } else {
        callback(null);
      }
    });

    // 返回取消監聽的函數
    return () => off(roomRef);
  }

  /**
   * 開始遊戲（生成第一題）
   * @param {string} roomId - 房間 ID
   * @param {Object} questionData - 題目資料
   * @returns {Promise<void>}
   */
  async startGame(roomId, questionData) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      await update(ref(this.database, `rooms/${roomId}`), {
        status: 'playing',
        startedAt: Date.now(),
        currentQuestion: questionData,
        questionNumber: 1
      });
      console.log('遊戲已開始');
    } catch (error) {
      console.error('開始遊戲失敗:', error);
      throw error;
    }
  }

  /**
   * 更新題目
   * @param {string} roomId - 房間 ID
   * @param {Object} questionData - 題目資料
   * @param {number} questionNumber - 題號
   * @returns {Promise<void>}
   */
  async updateQuestion(roomId, questionData, questionNumber) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      await update(ref(this.database, `rooms/${roomId}`), {
        currentQuestion: questionData,
        questionNumber: questionNumber
      });
    } catch (error) {
      console.error('更新題目失敗:', error);
      throw error;
    }
  }

  /**
   * 提交答案（對戰模式）
   * @param {string} roomId - 房間 ID
   * @param {string} username - 使用者名稱
   * @param {boolean} isCorrect - 是否答對
   * @param {number} score - 得分
   * @returns {Promise<void>}
   */
  async submitAnswer(roomId, username, isCorrect, score) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const playerRef = ref(this.database, `rooms/${roomId}/players/${username}`);
      const snapshot = await get(playerRef);

      if (snapshot.exists()) {
        const playerData = snapshot.val();
        await update(playerRef, {
          score: playerData.score + score,
          correctCount: playerData.correctCount + (isCorrect ? 1 : 0),
          wrongCount: playerData.wrongCount + (isCorrect ? 0 : 1)
        });

        // 如果答對，通知房主生成下一題
        if (isCorrect) {
          const roomRef = ref(this.database, `rooms/${roomId}`);
          await update(roomRef, {
            lastAnsweredBy: username,
            lastAnswerTime: Date.now()
          });
        }
      }
    } catch (error) {
      console.error('提交答案失敗:', error);
      throw error;
    }
  }

  /**
   * 切換輪次（協作模式）
   * @param {string} roomId - 房間 ID
   * @param {string} nextPlayer - 下一位玩家
   * @returns {Promise<void>}
   */
  async switchTurn(roomId, nextPlayer) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      await update(ref(this.database, `rooms/${roomId}`), {
        currentTurn: nextPlayer
      });
    } catch (error) {
      console.error('切換輪次失敗:', error);
      throw error;
    }
  }

  /**
   * 結束遊戲
   * @param {string} roomId - 房間 ID
   * @returns {Promise<void>}
   */
  async endGame(roomId) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      await update(ref(this.database, `rooms/${roomId}`), {
        status: 'finished',
        finishedAt: Date.now()
      });
      console.log('遊戲已結束');
    } catch (error) {
      console.error('結束遊戲失敗:', error);
      throw error;
    }
  }

  /**
   * 離開房間
   * @param {string} roomId - 房間 ID
   * @param {string} username - 使用者名稱
   * @returns {Promise<void>}
   */
  async leaveRoom(roomId, username) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      await update(ref(this.database, `rooms/${roomId}/players/${username}`), {
        connected: false
      });
      console.log('已離開房間');
    } catch (error) {
      console.error('離開房間失敗:', error);
      throw error;
    }
  }

  /**
   * 刪除房間
   * @param {string} roomId - 房間 ID
   * @returns {Promise<void>}
   */
  async deleteRoom(roomId) {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      await remove(ref(this.database, `rooms/${roomId}`));
      console.log('房間已刪除');
    } catch (error) {
      console.error('刪除房間失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取可用房間列表
   * @returns {Promise<Array>} - 房間列表
   */
  async getAvailableRooms() {
    if (!this.initialized) {
      throw new Error('Firebase 未初始化');
    }

    try {
      const roomsRef = ref(this.database, 'rooms');
      const snapshot = await get(roomsRef);

      if (snapshot.exists()) {
        const rooms = [];
        snapshot.forEach((roomSnapshot) => {
          const room = roomSnapshot.val();
          if (room.status === 'waiting' && Object.keys(room.players || {}).length < 2) {
            rooms.push({
              roomId: room.roomId,
              host: room.host,
              mode: room.mode,
              difficulty: room.difficulty,
              playerCount: Object.keys(room.players || {}).length
            });
          }
        });
        return rooms;
      } else {
        return [];
      }
    } catch (error) {
      console.error('獲取房間列表失敗:', error);
      throw error;
    }
  }
}

// 建立單例實例
export const firebaseManager = new FirebaseManager();
