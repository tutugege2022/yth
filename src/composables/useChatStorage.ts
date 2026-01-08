import { ref } from 'vue';

interface ChatMessage {
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface ChatHistory {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastMessageTime: number;
  userId: string;
  conversationId: string;
}

const DB_NAME = 'AiAssistantDB';
const DB_VERSION = 1;
const STORE_NAME = 'chatHistory';

let db: IDBDatabase | null = null;

// 初始化数据库
const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Failed to open database'));
    };

    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('lastMessageTime', 'lastMessageTime', { unique: false });
        store.createIndex('userId', 'userId', { unique: false });
      }
    };
  });
};

// 保存聊天记录
const saveChatHistory = async (chatData: ChatHistory): Promise<void> => {
  try {
    // 清理数据，确保所有字段都是可序列化的
    const cleanChatData: ChatHistory = {
      id: chatData.id || `chat_${Date.now()}`,
      title: chatData.title || '新对话',
      messages: chatData.messages.map((msg) => ({
        type: msg.type,
        content: msg.content || '',
        timestamp: msg.timestamp || Date.now(),
      })),
      lastMessageTime: chatData.lastMessageTime || Date.now(),
      userId: chatData.userId || `user_${Date.now()}`,
      conversationId: chatData.conversationId || `conv_${Date.now()}`,
    };

    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    await new Promise<void>((resolve, reject) => {
      const request = store.put(cleanChatData);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to save chat history'));
    });
  } catch (error) {
    console.error('保存聊天记录失败:', error);
    throw error;
  }
};

// 加载聊天历史列表
const loadChatHistories = async (): Promise<ChatHistory[]> => {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('lastMessageTime');

    return new Promise<ChatHistory[]>((resolve, reject) => {
      const request = index.openCursor(null, 'prev'); // 按时间倒序
      const results: ChatHistory[] = [];

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          results.push(cursor.value);
          cursor.continue();
        } else {
          resolve(results);
        }
      };

      request.onerror = () => {
        reject(new Error('Failed to load chat histories'));
      };
    });
  } catch (error) {
    console.error('加载聊天历史失败:', error);
    return [];
  }
};

// 根据ID加载特定聊天记录
const loadChatHistoryById = async (id: string): Promise<ChatHistory | null> => {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise<ChatHistory | null>((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => {
        resolve(request.result || null);
      };
      request.onerror = () => {
        reject(new Error('Failed to load chat history'));
      };
    });
  } catch (error) {
    console.error('加载聊天记录失败:', error);
    return null;
  }
};

// 删除聊天记录
const deleteChatHistory = async (id: string): Promise<void> => {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    await new Promise<void>((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to delete chat history'));
    });
  } catch (error) {
    console.error('删除聊天记录失败:', error);
    throw error;
  }
};

// 清空所有聊天记录
const clearAllChatHistory = async (): Promise<void> => {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    await new Promise<void>((resolve, reject) => {
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to clear chat history'));
    });
  } catch (error) {
    console.error('清空聊天记录失败:', error);
    throw error;
  }
};

// 获取存储使用情况
const getStorageInfo = async (): Promise<{ count: number; size: number }> => {
  try {
    const histories = await loadChatHistories();
    const count = histories.length;

    // 估算存储大小（粗略计算）
    const size = histories.reduce((total, history) => {
      return total + JSON.stringify(history).length;
    }, 0);

    return { count, size };
  } catch (error) {
    console.error('获取存储信息失败:', error);
    return { count: 0, size: 0 };
  }
};

// 导出composable
export const useChatStorage = () => {
  const chatHistories = ref<ChatHistory[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // 刷新聊天历史列表
  const refreshChatHistories = async (): Promise<ChatHistory[]> => {
    isLoading.value = true;
    error.value = null;

    try {
      chatHistories.value = await loadChatHistories();
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载失败';
    } finally {
      isLoading.value = false;
    }

    return chatHistories.value;
  };

  // 保存聊天记录并刷新列表
  const saveAndRefresh = async (chatData: ChatHistory) => {
    try {
      await saveChatHistory(chatData);
      await refreshChatHistories();
    } catch (err) {
      error.value = err instanceof Error ? err.message : '保存失败';
      throw err;
    }
  };

  // 删除聊天记录并刷新列表
  const deleteAndRefresh = async (id: string) => {
    try {
      await deleteChatHistory(id);
      await refreshChatHistories();
    } catch (err) {
      error.value = err instanceof Error ? err.message : '删除失败';
      throw err;
    }
  };

  return {
    chatHistories,
    isLoading,
    error,
    saveChatHistory: saveAndRefresh,
    loadChatHistories: refreshChatHistories,
    loadChatHistoryById,
    deleteChatHistory: deleteAndRefresh,
    clearAllChatHistory,
    getStorageInfo,
  };
};

// 导出类型
export type { ChatMessage, ChatHistory };
