import { Faction, Scene, Character, Task, Item } from './types';

export const INITIAL_FACTIONS: Faction[] = [
  { id: '1', name: '宛萍的势力', relationship: 90, description: '以金陵大戏院为核心。姐姐何宛萍用金条和人情编织的保护网。只效忠于家族利益。', icon: 'anchor' },
  { id: '2', name: '中共地下党', relationship: 100, description: '你的信仰所在。在黑暗中唯一的星火。纪律严明，随时准备牺牲。', icon: 'star' },
  { id: '3', name: '76号特工总部', relationship: -100, description: '极司菲尔路76号。汪伪政权的鹰犬，手段残忍，专门捕杀抗日分子。', icon: 'skull' },
  { id: '4', name: '梅机关 (日军)', relationship: -100, description: '掌控上海实权的日本情报机构。隐藏在幕后的操纵者。', icon: 'flag' },
  { id: '5', name: '军统 (KMT)', relationship: 0, description: '重庆方面的特工。既是抗日的盟友，也是潜在的政治对手。', icon: 'shield' },
];

export const SCENES: Scene[] = [
  { id: 'residence', name: '霞飞路·石库门宅邸', description: '何宛萍的私宅。虽然位于法租界闹市，屋内却如铁桶般安全。这里是姐姐为你打造的“金丝笼”。', imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e35a6?q=80&w=2070&auto=format&fit=crop' }, // Vintage interior
  { id: 'theatre', name: '金陵大戏院', description: '不仅是名伶登台的声色场，更是各方势力交换情报的灰色中心。后台比前台更精彩。', imageUrl: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?q=80&w=2070&auto=format&fit=crop' }, // Theatre curtain/dark stage
  { id: 'settlement', name: '公共租界', description: '列强治下的繁华孤岛。十里洋场，鱼龙混杂，是冒险家的乐园，也是特工的猎场。', imageUrl: 'https://images.unsplash.com/photo-1542385151-efd9000d8def?q=80&w=2050&auto=format&fit=crop' }, // Rainy street/city
  { id: 'warzone', name: '华界 (日控区)', description: '被日军完全控制的沦陷区。断壁残垣中潜伏着无数危险。进入这里意味着失去租界的庇护。', imageUrl: 'https://images.unsplash.com/photo-1447968954315-3f0c44f7313c?q=80&w=1920&auto=format&fit=crop' }, // Ruins/Dark landscape
];

export const MOCK_CHARACTERS: Character[] = [
  { id: 'c1', name: '何宛萍', title: '大戏院老板 / 姐姐', description: '在这个乱世长袖善舞的女人。她爱你胜过一切，因此绝不允许你涉险参与政治。', status: 'alive', trust: 85 },
  { id: 'c2', name: '阿四', title: '贴身保镖', description: '何宛萍的影子。沉默寡言，枪法极快。只听命于姐姐一人。', status: 'alive', trust: 60 },
  { id: 'c3', name: '李士群', title: '76号头目', description: '传闻中阴鸷狠毒的特务头子。你曾在资料照片上见过这双如毒蛇般的眼睛。', status: 'alive', trust: -100 },
];

export const MOCK_TASKS: Task[] = [
  { id: 't1', title: '潜伏伪装', description: '让姐姐相信你只是个一心求学的落魄学生，消除她对你这三年行踪的怀疑。', status: 'active' },
  { id: 't2', title: '接头暗号', description: '在不引起阿四注意的情况下，前往金陵大戏院后台，寻找代号“夜莺”的同志。', status: 'active' },
];

export const MOCK_ITEMS: Item[] = [
  { id: 'i1', name: '勃朗宁M1906', type: 'weapon', description: '小巧精致的袖珍手枪，适合女性藏匿。枪身冰冷，弹夹压满。', quantity: 1, isEquipped: true },
  { id: 'i2', name: '密电码本', type: 'document', description: '一本伪装成《红楼梦》的线装书，字里行间藏着组织的联络暗语。', quantity: 1 },
  { id: 'i3', name: '姐姐的照片', type: 'misc', description: '三年前在南京路照相馆的合影。那时上海还没有完全沦陷，姐姐的笑容也没有现在这般疲惫。', quantity: 1 },
  { id: 'i4', name: '法币', type: 'misc', description: '几卷法币。通货膨胀让它们贬值得厉害，但在租界里打点门房还是好用的。', quantity: 50 },
];