import { useEffect, useState } from 'react';
import ChatInterface from './components/ChatInterface';
import {
    IconCharacters,
    IconFactions,
    IconInventory,
    IconLogs,
    IconMap,
    IconRadio,
    IconSave,
    IconTasks
} from './components/Icons';
import Modal from './components/Modal';
import { INITIAL_FACTIONS, MOCK_CHARACTERS, MOCK_ITEMS, MOCK_TASKS, SCENES } from './constants';
import { chatWithGemini } from './services/geminiService';
import { Message, ModalType, SceneId } from './types';

export default function App() {
  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [currentScene, setCurrentScene] = useState<SceneId>('residence'); // Start at Residence

  // Initialize Game with specific Narrative Hook
  useEffect(() => {
    const welcomeMsg: Message = {
      id: 'init-1',
      role: 'model',
      text: '1940年，初冬。上海孤岛。\n\n雨水敲打着霞飞路石库门老宅的窗棂，发出沉闷的声响。屋内的留声机正低低吟唱着周璇的《天涯歌女》，暖黄色的灯光却驱不散你心头的寒意。\n\n你——何宛婷，中共地下党代号“寒蝉”，在阔别三年后，终于回到了这个既熟悉又陌生的地方。你的任务是利用姐姐何宛萍的社会地位，在租界建立新的情报站。\n\n楼梯上传来高跟鞋敲击木板的清脆声响，紧接着是那把熟悉的、带着三分慵懒七分威严的嗓音：\n\n“阿四，去把窗户关严实了。二小姐刚回来身子弱，受不得这上海滩的阴风。”\n\n门把手转动。你迅速将藏在箱底的勃朗宁手枪压在衣物最深处，转身换上一副天真怯懦的笑容。',
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);
  }, []);

  // Handlers
  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await chatWithGemini(history, userMsg.text);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || '...',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const closeModal = () => setActiveModal('none');

  // Renderers for specific modals
  const renderModalContent = () => {
    switch (activeModal) {
      case 'factions':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INITIAL_FACTIONS.map(f => (
              <div key={f.id} className="glass-panel p-6 rounded border-l-4 border-l-rouge-500 hover:bg-white/5 transition-colors">
                 <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-serif text-camel-100">{f.name}</h3>
                    <span className={`text-sm px-2 py-1 rounded ${f.relationship > 0 ? 'bg-green-900/50 text-green-200' : 'bg-red-900/50 text-red-200'}`}>
                      关系: {f.relationship}
                    </span>
                 </div>
                 <p className="text-camel-100/70 text-sm font-light leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        );
      case 'characters':
        return (
           <div className="space-y-4">
              {MOCK_CHARACTERS.map(c => (
                <div key={c.id} className="glass-panel p-4 flex gap-4 items-center group hover:border-rouge-500/50 transition-all">
                  <div className="w-16 h-16 bg-crow-800 rounded-full border-2 border-camel-100/30 flex items-center justify-center overflow-hidden shrink-0">
                    <span className="text-2xl font-serif text-camel-100/50 group-hover:text-rouge-500 transition-colors">{c.name[0]}</span>
                  </div>
                  <div>
                    <h3 className="text-lg text-camel-100 font-serif flex items-center gap-2">
                      {c.name}
                      <span className="text-[10px] uppercase tracking-wider text-camel-100/40 border border-camel-100/20 px-1.5 py-0.5 rounded">{c.title}</span>
                    </h3>
                    <p className="text-sm text-camel-100/60 mt-1 leading-relaxed">{c.description}</p>
                  </div>
                </div>
              ))}
           </div>
        );
      case 'tasks':
        return (
          <div className="space-y-6">
            {MOCK_TASKS.map(t => (
               <div key={t.id} className="relative pl-8 border-l border-dashed border-camel-100/30 py-2">
                 <div className="absolute -left-[5px] top-3 w-2.5 h-2.5 bg-rouge-500 rounded-full shadow-[0_0_8px_rgba(201,26,57,0.8)] animate-pulse"></div>
                 <h3 className="text-xl font-serif text-camel-50">{t.title}</h3>
                 <p className="text-camel-100/60 mt-2 font-light">{t.description}</p>
                 <div className="mt-3 flex gap-2">
                    <span className="text-xs border border-rouge-500/50 text-rouge-500 px-2 py-0.5 rounded">执行中</span>
                 </div>
               </div>
            ))}
          </div>
        );
      case 'logs':
        return (
          <div className="space-y-6 font-serif text-camel-100/80 leading-loose">
            <div className="relative pb-6 border-l border-camel-100/10 pl-6">
               <span className="absolute -left-1.5 top-1.5 w-3 h-3 bg-crow-900 border border-rouge-500 rounded-full"></span>
               <p className="text-sm text-rouge-500 font-bold mb-1">1940年11月14日 - 归来</p>
               <p>抵达上海十六铺码头。为了躲避特高课的盘查，不得不丢弃了部分行李。这是三年来第一次见到姐姐何宛萍。</p>
            </div>
            <div className="relative pb-6 border-l border-camel-100/10 pl-6 opacity-50">
               <span className="absolute -left-1.5 top-1.5 w-3 h-3 bg-crow-900 border border-camel-100/30 rounded-full"></span>
               <p className="text-sm text-camel-100/50 font-bold mb-1">3年前 - 离别</p>
               <p>不辞而别前往延安。姐姐一直以为我在北平读书。</p>
            </div>
          </div>
        );
      case 'saveload':
        return (
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-panel aspect-[3/4] p-4 flex flex-col justify-between hover:border-camel-100/60 cursor-pointer group transition-all relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
                    <IconSave className="w-4 h-4 text-camel-100" />
                  </div>
                  <div className="text-center mt-8 z-10">
                     <div className="w-16 h-16 mx-auto border border-camel-100/10 rounded-full flex items-center justify-center group-hover:border-rouge-500/50 transition-colors">
                        <span className="font-serif text-2xl text-camel-100/20 group-hover:text-rouge-500">{i}</span>
                     </div>
                     <h4 className="mt-4 font-serif text-lg tracking-widest">机密档案 {i}</h4>
                  </div>
                  <div className="text-center text-xs text-camel-100/40 z-10">
                    {i === 1 ? '1940-11-14 霞飞路' : '（空白卷宗）'}
                  </div>
                </div>
              ))}
           </div>
        );
      case 'inventory':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {MOCK_ITEMS.map(item => (
                <div key={item.id} className={`glass-panel p-4 flex flex-col gap-2 relative group overflow-hidden ${item.isEquipped ? 'border-rouge-500/50 bg-rouge-500/5' : ''}`}>
                   {item.isEquipped && (
                     <div className="absolute top-0 right-0 bg-rouge-500 text-white text-[10px] px-2 py-0.5 rounded-bl-lg z-10 font-bold tracking-wider">
                       已装备
                     </div>
                   )}
                   <div className="flex items-start gap-3">
                     <div className="w-12 h-12 bg-crow-800 rounded border border-camel-100/20 flex items-center justify-center shrink-0">
                        {/* Placeholder generic icons based on type logic */}
                        <div className="text-2xl opacity-50">
                          {item.type === 'weapon' ? '🔫' : item.type === 'document' ? '📄' : item.type === 'tool' ? '🔧' : '📦'}
                        </div>
                     </div>
                     <div className="flex-1 min-w-0">
                       <h4 className="font-serif text-camel-100 font-bold truncate">{item.name}</h4>
                       <span className="text-[10px] text-camel-100/40 uppercase tracking-widest border border-camel-100/10 px-1 rounded">
                         {item.type.toUpperCase()}
                       </span>
                     </div>
                   </div>
                   <div className="mt-2 text-xs text-camel-100/60 font-light leading-relaxed border-t border-camel-100/10 pt-2">
                     {item.description}
                   </div>
                   <div className="mt-auto pt-2 flex justify-between items-center text-[10px] text-camel-100/30">
                      <span>QTY: {item.quantity}</span>
                      <button className="hover:text-rouge-500 transition-colors">查看详情 &rarr;</button>
                   </div>
                </div>
             ))}
          </div>
        );
      default:
        return <div className="text-center p-10 text-camel-100/50">暂无内容</div>;
    }
  };

  const getModalTitle = () => {
    switch (activeModal) {
      case 'factions': return '上海滩势力分布';
      case 'characters': return '核心人物档案';
      case 'logs': return '潜伏日志';
      case 'tasks': return '最高指令';
      case 'saveload': return '档案室';
      case 'inventory': return '随身行囊 / 装备';
      default: return '';
    }
  };

  return (
    <div className="h-screen w-screen bg-crow-900 text-camel-100 flex flex-col overflow-hidden font-sans bg-noise">

      {/* Top Bar */}
      <header className="h-16 glass-panel z-40 px-6 flex items-center justify-between shrink-0 border-b border-camel-100/20">
        <div className="flex items-center gap-3">
          <IconRadio className="text-rouge-500 w-6 h-6 animate-pulse" />
          <h1 className="text-2xl font-serif tracking-[0.2em] font-bold text-transparent bg-clip-text bg-gradient-to-r from-camel-100 via-white to-camel-200 text-glow">
            千里之外
          </h1>
        </div>
        <div className="flex gap-4 text-xs font-serif tracking-widest text-camel-100/60">
           <span className="hidden sm:inline-block">上海公共租界</span>
           <span className="text-rouge-500 flex items-center gap-1">
             <span className="w-1.5 h-1.5 bg-rouge-500 rounded-full animate-pulse"></span>
             戒备状态
           </span>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 flex overflow-hidden relative">

        {/* Left Sidebar (Navigation & Stats) */}
        <aside className="w-20 lg:w-64 glass-panel border-r border-camel-100/10 flex flex-col z-30 shrink-0 transition-all">

          {/* Scene Navigation */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
             <div className="text-xs text-camel-100/30 uppercase tracking-widest text-center py-4 lg:text-left lg:px-4">行动地图</div>
             {SCENES.map(scene => (
               <button
                 key={scene.id}
                 onClick={() => setCurrentScene(scene.id)}
                 className={`w-full p-3 rounded-md flex flex-col lg:flex-row items-center gap-3 transition-all duration-300 group relative overflow-hidden
                   ${currentScene === scene.id ? 'bg-rouge-500/20 text-camel-50 border border-rouge-500/30' : 'hover:bg-white/5 text-camel-100/60'}
                 `}
               >
                 {/* Selection Indicator */}
                 {currentScene === scene.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-rouge-500"></div>}

                 <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-camel-100/20 group-hover:border-camel-100/50 transition-colors">
                    <img src={scene.imageUrl} alt={scene.name} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                 </div>
                 <div className="hidden lg:block text-left">
                   <div className="font-serif text-sm font-bold">{scene.name}</div>
                   <div className="text-[10px] opacity-60 truncate max-w-[120px]">{scene.description}</div>
                 </div>
               </button>
             ))}
          </div>

          {/* Tools / Bottom Menu */}
          <div className="p-2 border-t border-camel-100/10 space-y-1">
             {[
               { id: 'factions', icon: IconFactions, label: '势力' },
               { id: 'characters', icon: IconCharacters, label: '人物' },
               { id: 'tasks', icon: IconTasks, label: '任务' },
               { id: 'inventory', icon: IconInventory, label: '物品' },
               { id: 'logs', icon: IconLogs, label: '日志' },
               { id: 'saveload', icon: IconSave, label: '档案' },
             ].map(item => (
               <button
                 key={item.id}
                 onClick={() => setActiveModal(item.id as ModalType)}
                 className="w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded hover:bg-white/5 text-camel-100/70 hover:text-camel-100 transition-colors group"
               >
                 <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                 <span className="hidden lg:block font-serif tracking-wider text-sm">{item.label}</span>
               </button>
             ))}
          </div>
        </aside>

        {/* Center: Main Game Area */}
        <section className="flex-1 flex flex-col relative min-w-0">
           {/* Scene Visual Header */}
           <div className="h-32 sm:h-48 w-full relative shrink-0 overflow-hidden border-b border-camel-100/20">
              <div className="absolute inset-0 bg-crow-900/40 z-10"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-crow-900 to-transparent z-10"></div>
              <img
                src={SCENES.find(s => s.id === currentScene)?.imageUrl}
                className="w-full h-full object-cover opacity-60 grayscale sepia-[.3] scale-105 animate-pulse-slow"
                alt="Scene Background"
              />
              <div className="absolute bottom-4 left-6 z-20">
                 <div className="flex items-center gap-2 text-rouge-500 mb-1">
                    <IconMap className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-widest font-bold">Current Location</span>
                 </div>
                 <h2 className="text-3xl font-serif text-white text-glow tracking-widest">{SCENES.find(s => s.id === currentScene)?.name}</h2>
              </div>
           </div>

           {/* Chat Area */}
           <div className="flex-1 relative">
             <ChatInterface
                messages={messages}
                input={input}
                setInput={setInput}
                onSend={handleSendMessage}
                isLoading={isLoading}
             />
           </div>
        </section>

      </main>

      {/* Modals */}
      <Modal
        isOpen={activeModal !== 'none'}
        onClose={closeModal}
        title={getModalTitle()}
      >
        {renderModalContent()}
      </Modal>

    </div>
  );
}
