/**
 * 多人模式管理模組
 */

import { firebaseManager } from './firebase.js';

export class MultiplayerManager {
  constructor() {
    this.currentRoom = null;
    this.currentMode = null; // 'battle' 或 'coop'
    this.username = null;
    this.roomListener = null;
    this.isHost = false;
  }

  /**
   * 創建房間
   */
  async createRoom(username, mode, difficulty) {
    try {
      this.username = username;
      this.currentMode = mode;
      this.isHost = true;

      const roomId = await firebaseManager.createRoom(username, mode, difficulty);
      this.currentRoom = roomId;

      console.log('房間已創建:', roomId);
      return roomId;
    } catch (error) {
      console.error('創建房間失敗:', error);
      throw error;
    }
  }

  /**
   * 加入房間
   */
  async joinRoom(roomId, username) {
    try {
      this.username = username;
      this.isHost = false;

      const roomData = await firebaseManager.joinRoom(roomId, username);
      this.currentRoom = roomId;
      this.currentMode = roomData.mode;

      console.log('已加入房間:', roomId);
      return roomData;
    } catch (error) {
      console.error('加入房間失敗:', error);
      throw error;
    }
  }

  /**
   * 開始監聽房間
   */
  startListening(callback) {
    if (!this.currentRoom) {
      throw new Error('未加入房間');
    }

    this.roomListener = firebaseManager.listenToRoom(this.currentRoom, (roomData) => {
      if (roomData) {
        callback(roomData);
      } else {
        console.warn('房間已被刪除');
        callback(null);
      }
    });
  }

  /**
   * 停止監聽
   */
  stopListening() {
    if (this.roomListener) {
      this.roomListener();
      this.roomListener = null;
    }
  }

  /**
   * 開始遊戲
   */
  async startGame(questionData) {
    if (!this.currentRoom) {
      throw new Error('未加入房間');
    }

    try {
      await firebaseManager.startGame(this.currentRoom, questionData);
    } catch (error) {
      console.error('開始遊戲失敗:', error);
      throw error;
    }
  }

  /**
   * 更新題目
   */
  async updateQuestion(questionData, questionNumber) {
    if (!this.currentRoom) {
      throw new Error('未加入房間');
    }

    try {
      await firebaseManager.updateQuestion(this.currentRoom, questionData, questionNumber);
    } catch (error) {
      console.error('更新題目失敗:', error);
      throw error;
    }
  }

  /**
   * 提交答案
   */
  async submitAnswer(isCorrect, score) {
    if (!this.currentRoom || !this.username) {
      throw new Error('未加入房間或未設置用戶名');
    }

    try {
      await firebaseManager.submitAnswer(this.currentRoom, this.username, isCorrect, score);
    } catch (error) {
      console.error('提交答案失敗:', error);
      throw error;
    }
  }

  /**
   * 切換輪次（協作模式）
   */
  async switchTurn(nextPlayer) {
    if (!this.currentRoom) {
      throw new Error('未加入房間');
    }

    try {
      await firebaseManager.switchTurn(this.currentRoom, nextPlayer);
    } catch (error) {
      console.error('切換輪次失敗:', error);
      throw error;
    }
  }

  /**
   * 結束遊戲
   */
  async endGame() {
    if (!this.currentRoom) {
      throw new Error('未加入房間');
    }

    try {
      await firebaseManager.endGame(this.currentRoom);
    } catch (error) {
      console.error('結束遊戲失敗:', error);
      throw error;
    }
  }

  /**
   * 離開房間
   */
  async leaveRoom() {
    if (!this.currentRoom || !this.username) {
      return;
    }

    try {
      await firebaseManager.leaveRoom(this.currentRoom, this.username);
      this.stopListening();

      // 如果是房主，刪除房間
      if (this.isHost) {
        await firebaseManager.deleteRoom(this.currentRoom);
      }

      this.currentRoom = null;
      this.currentMode = null;
      this.isHost = false;
    } catch (error) {
      console.error('離開房間失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取對手資訊
   */
  getOpponent(roomData) {
    if (!roomData || !roomData.players) {
      return null;
    }

    const players = Object.values(roomData.players);
    return players.find(p => p.username !== this.username);
  }

  /**
   * 檢查是否輪到自己（協作模式）
   */
  isMyTurn(roomData) {
    if (this.currentMode !== 'coop') {
      return true; // 對戰模式總是可以答題
    }

    return roomData && roomData.currentTurn === this.username;
  }

  /**
   * 獲取房間玩家列表
   */
  getPlayers(roomData) {
    if (!roomData || !roomData.players) {
      return [];
    }

    return Object.values(roomData.players);
  }

  /**
   * 檢查房間是否已滿
   */
  isRoomFull(roomData) {
    if (!roomData || !roomData.players) {
      return false;
    }

    return Object.keys(roomData.players).length >= 2;
  }
}

// 建立單例實例
export const multiplayerManager = new MultiplayerManager();
