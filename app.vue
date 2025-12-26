<template>
  <div class="app-container bg-noise">
    <!-- Top Bar -->
    <header class="top-bar">
      <div class="header-left">
        <IconRadio class="radio-icon pulse-slow" />
        <h1 class="app-title">千里之外</h1>
      </div>
      <div class="header-right">
        <span class="location-text">上海公共租界</span>
        <span class="status-indicator">
          <span class="status-dot"></span>
          戒备状态
        </span>
      </div>
    </header>

    <!-- Main Content Layout -->
    <main class="main-content">
      <!-- Left Sidebar -->
      <aside class="sidebar">
        <!-- Scene Navigation -->
        <div class="scene-nav">
          <div class="nav-title">行动地图</div>
          <button
            v-for="scene in SCENES"
            :key="scene.id"
            @click="currentScene = scene.id"
            :class="['scene-button', currentScene === scene.id ? 'active' : '']"
          >
            <div class="scene-image-wrapper">
              <img :src="scene.imageUrl" :alt="scene.name" class="scene-image" />
            </div>
            <div class="scene-info">
              <div class="scene-name">{{ scene.name }}</div>
              <div class="scene-desc">{{ scene.description }}</div>
            </div>
            <div v-if="currentScene === scene.id" class="selection-indicator"></div>
          </button>
        </div>

        <!-- Tools / Bottom Menu -->
        <div class="tools-menu">
          <button v-for="item in menuItems" :key="item.id" @click="activeModal = item.id" class="tool-button">
            <component :is="item.icon" class="tool-icon" />
            <span class="tool-label">{{ item.label }}</span>
          </button>
        </div>
      </aside>

      <!-- Center: Main Game Area -->
      <section class="game-area">
        <!-- Scene Visual Header -->
        <div class="scene-header">
          <div class="scene-overlay"></div>
          <div class="scene-gradient"></div>
          <img :src="currentSceneData?.imageUrl" class="scene-bg-image" alt="Scene Background" />
          <div class="scene-title-area">
            <div class="scene-title-meta">
              <IconMap class="map-icon" />
              <span>Current Location</span>
            </div>
            <h2 class="scene-title">{{ currentSceneData?.name }}</h2>
          </div>
        </div>

        <!-- Chat Area -->
        <div class="chat-area">
          <ChatInterface
            :messages="displayMessages"
            v-model="input"
            :is-loading="isLoading"
            @send="handleSendMessage"
          />
        </div>
      </section>
    </main>

    <!-- Modals -->
    <Modal :is-open="activeModal !== 'none'" :title="getModalTitle()" @close="closeModal">
      <component :is="modalContentComponent" />
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import ChatInterface from './components/ChatInterface.vue';
import IconCharacters from './components/IconCharacters.vue';
import IconFactions from './components/IconFactions.vue';
import IconInventory from './components/IconInventory.vue';
import IconLogs from './components/IconLogs.vue';
import IconMap from './components/IconMap.vue';
import IconRadio from './components/IconRadio.vue';
import IconSave from './components/IconSave.vue';
import IconTasks from './components/IconTasks.vue';
import Modal from './components/Modal.vue';
import CharactersModal from './components/modals/CharactersModal.vue';
import FactionsModal from './components/modals/FactionsModal.vue';
import InventoryModal from './components/modals/InventoryModal.vue';
import LogsModal from './components/modals/LogsModal.vue';
import SaveLoadModal from './components/modals/SaveLoadModal.vue';
import TasksModal from './components/modals/TasksModal.vue';
import { SCENES } from './constants';
import type { Message, ModalType, SceneId } from './types';

// State
const input = ref('');
const isLoading = ref(false);
const activeModal = ref<ModalType>('none');
const currentScene = ref<SceneId>('residence');
const displayMessages = ref<Message[]>([]);

// Menu items
const menuItems = [
  { id: 'factions' as ModalType, icon: IconFactions, label: '势力' },
  { id: 'characters' as ModalType, icon: IconCharacters, label: '人物' },
  { id: 'tasks' as ModalType, icon: IconTasks, label: '任务' },
  { id: 'inventory' as ModalType, icon: IconInventory, label: '物品' },
  { id: 'logs' as ModalType, icon: IconLogs, label: '日志' },
  { id: 'saveload' as ModalType, icon: IconSave, label: '档案' },
];

// Computed
const currentSceneData = computed(() => {
  return SCENES.find(s => s.id === currentScene.value);
});

const modalContentComponent = computed(() => {
  switch (activeModal.value) {
    case 'factions':
      return FactionsModal;
    case 'characters':
      return CharactersModal;
    case 'tasks':
      return TasksModal;
    case 'inventory':
      return InventoryModal;
    case 'logs':
      return LogsModal;
    case 'saveload':
      return SaveLoadModal;
    default:
      return null;
  }
});

// Initialize: Load messages from tavern
onMounted(async () => {
  await loadMessagesFromTavern();

  // If no messages, show welcome message
  if (displayMessages.value.length === 0) {
    const welcomeMsg: Message = {
      id: 'init-1',
      role: 'model',
      text: '1940年，初冬。上海孤岛。\n\n雨水敲打着霞飞路石库门老宅的窗棂，发出沉闷的声响。屋内的留声机正低低吟唱着周璇的《天涯歌女》，暖黄色的灯光却驱不散你心头的寒意。\n\n你——何宛婷，中共地下党代号"寒蝉"，在阔别三年后，终于回到了这个既熟悉又陌生的地方。你的任务是利用姐姐何宛萍的社会地位，在租界建立新的情报站。\n\n楼梯上传来高跟鞋敲击木板的清脆声响，紧接着是那把熟悉的、带着三分慵懒七分威严的嗓音：\n\n"阿四，去把窗户关严实了。二小姐刚回来身子弱，受不得这上海滩的阴风。"\n\n门把手转动。你迅速将藏在箱底的勃朗宁手枪压在衣物最深处，转身换上一副天真怯懦的笑容。',
      timestamp: new Date(),
    };
    displayMessages.value = [welcomeMsg];
  }
});

// Load messages from tavern
const loadMessagesFromTavern = async () => {
  try {
    const lastMessageId = getLastMessageId();
    if (lastMessageId >= 0) {
      const chatMessages = getChatMessages(`0-${lastMessageId}`);
      displayMessages.value = chatMessages.map(msg => ({
        id: msg.message_id.toString(),
        role: msg.role === 'user' ? 'user' : 'model',
        text: msg.message,
        timestamp: new Date(),
      }));
    }
  } catch (error) {
    console.error('Failed to load messages from tavern:', error);
  }
};

// Watch for new messages from tavern using events
onMounted(() => {
  // Listen for new messages
  eventOn(tavern_events.MESSAGE_RECEIVED, async () => {
    await loadMessagesFromTavern();
    isLoading.value = false;
  });

  // Listen for message updates
  eventOn(tavern_events.MESSAGE_UPDATED, async () => {
    await loadMessagesFromTavern();
  });

  // Listen for chat changes
  eventOn(tavern_events.CHAT_CHANGED, async () => {
    await loadMessagesFromTavern();
  });
});

// Handlers
const handleSendMessage = async () => {
  if (!input.value.trim()) return;

  const userText = input.value.trim();
  input.value = '';
  isLoading.value = true;

  try {
    // Create user message in tavern
    await createChatMessages([
      {
        role: 'user',
        message: userText,
      },
    ]);

    // Trigger AI generation
    await triggerSlash('/trigger');

    // The MESSAGE_RECEIVED event will handle reloading messages
    // isLoading will be set to false in the event handler
  } catch (error) {
    console.error('Failed to send message:', error);
    isLoading.value = false;
  }
};

const closeModal = () => {
  activeModal.value = 'none';
};

const getModalTitle = () => {
  switch (activeModal.value) {
    case 'factions':
      return '上海滩势力分布';
    case 'characters':
      return '核心人物档案';
    case 'logs':
      return '潜伏日志';
    case 'tasks':
      return '最高指令';
    case 'saveload':
      return '档案室';
    case 'inventory':
      return '随身行囊 / 装备';
    default:
      return '';
  }
};
</script>

<style lang="scss" scoped>
.app-container {
  height: 100vh;
  width: 100vw;
  background-color: var(--crow-900);
  color: var(--camel-100);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: 'Inter', sans-serif;
}

.top-bar {
  height: 4rem;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(230, 202, 164, 0.2);
  flex-shrink: 0;
  z-index: 40;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.radio-icon {
  color: var(--rouge-500);
  width: 1.5rem;
  height: 1.5rem;
}

.app-title {
  font-size: 1.5rem;
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 0.2em;
  font-weight: bold;
  background: linear-gradient(to right, var(--camel-100), white, var(--camel-200));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 10px rgba(230, 202, 164, 0.3);
}

.header-right {
  display: flex;
  gap: 1rem;
  font-size: 0.75rem;
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 0.1em;
  color: hsla(30, 40%, 85%, 0.6);
}

.location-text {
  display: none;
}

@media (min-width: 640px) {
  .location-text {
    display: inline-block;
  }
}

.status-indicator {
  color: var(--rouge-500);
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.status-dot {
  width: 0.375rem;
  height: 0.375rem;
  background: var(--rouge-500);
  border-radius: 50%;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

.sidebar {
  width: 5rem;
  border-right: 1px solid rgba(230, 202, 164, 0.1);
  display: flex;
  flex-direction: column;
  z-index: 30;
  flex-shrink: 0;
  transition: width 0.3s;
}

@media (min-width: 1024px) {
  .sidebar {
    width: 16rem;
  }
}

.scene-nav {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-title {
  font-size: 0.75rem;
  color: hsla(30, 40%, 85%, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  text-align: center;
  padding: 1rem 0;
}

@media (min-width: 1024px) {
  .nav-title {
    text-align: left;
    padding-left: 1rem;
  }
}

.scene-button {
  width: 100%;
  padding: 0.75rem;
  border-radius: 0.375rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.3s;
  position: relative;
  overflow: hidden;
  background: none;
  border: none;
  cursor: pointer;
  color: hsla(30, 40%, 85%, 0.6);

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--camel-100);
  }

  &.active {
    background: hsla(350, 75%, 45%, 0.2);
    color: var(--camel-100);
    border: 1px solid hsla(350, 75%, 45%, 0.3);
  }
}

@media (min-width: 1024px) {
  .scene-button {
    flex-direction: row;
  }
}

.scene-image-wrapper {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid rgba(230, 202, 164, 0.2);
  flex-shrink: 0;
  transition: border-color 0.3s;
}

.scene-button:hover .scene-image-wrapper {
  border-color: rgba(230, 202, 164, 0.5);
}

.scene-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.7;
  transition: opacity 0.3s;
}

.scene-button:hover .scene-image {
  opacity: 1;
}

.scene-info {
  display: none;
  text-align: left;
}

@media (min-width: 1024px) {
  .scene-info {
    display: block;
  }
}

.scene-name {
  font-family: 'Noto Serif SC', serif;
  font-size: 0.875rem;
  font-weight: bold;
}

.scene-desc {
  font-size: 0.625rem;
  opacity: 0.6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 7.5rem;
}

.selection-indicator {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 0.25rem;
  background: var(--rouge-500);
}

.tools-menu {
  padding: 0.5rem;
  border-top: 1px solid rgba(230, 202, 164, 0.1);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.tool-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 0.375rem;
  background: none;
  border: none;
  cursor: pointer;
  color: hsla(30, 40%, 85%, 0.7);
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--camel-100);
  }
}

.tool-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.tool-label {
  display: none;
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 0.1em;
  font-size: 0.875rem;
}

@media (min-width: 1024px) {
  .tool-label {
    display: block;
  }
}

.game-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  min-width: 0;
}

.scene-header {
  height: 8rem;
  width: 100%;
  position: relative;
  flex-shrink: 0;
  overflow: hidden;
  border-bottom: 1px solid rgba(230, 202, 164, 0.2);
}

@media (min-width: 640px) {
  .scene-header {
    height: 12rem;
  }
}

.scene-overlay {
  position: absolute;
  inset: 0;
  background: hsla(210, 80%, 15%, 0.4);
  z-index: 10;
}

.scene-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, var(--crow-900), transparent);
  z-index: 10;
}

.scene-bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.6;
  filter: grayscale(100%) sepia(30%);
  transform: scale(1.05);
  animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.scene-title-area {
  position: absolute;
  bottom: 1rem;
  left: 1.5rem;
  z-index: 20;
}

.scene-title-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--rouge-500);
  margin-bottom: 0.25rem;
}

.map-icon {
  width: 1rem;
  height: 1rem;
}

.scene-title-meta span {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: bold;
}

.scene-title {
  font-size: 1.875rem;
  font-family: 'Noto Serif SC', serif;
  color: white;
  text-shadow: 0 0 10px rgba(230, 202, 164, 0.3);
  letter-spacing: 0.1em;
}

.chat-area {
  flex: 1;
  position: relative;
}
</style>
