export type InspirationType = 'quote' | 'photo' | 'sketch' | 'note';

export interface Inspiration {
  id: string;
  type: InspirationType;
  text: string;
  caption?: string;
  tone: string;
}

export const INSPIRATIONS: Inspiration[] = [
  {
    id: 'i-01',
    type: 'quote',
    text: '「我们读诗写诗，并不是因为它们好玩。我们读诗写诗，是因为我们是人类的一分子。」',
    caption: '——《死亡诗社》',
    tone: '#f5f5f7',
  },
  {
    id: 'i-02',
    type: 'photo',
    text: '',
    caption: '胶片 · 雨后的窗边',
    tone: '#d8d5d0',
  },
  {
    id: 'i-03',
    type: 'note',
    text: '界面里的「留白」不是空，是呼吸。删掉一个边框，往往比加一个更接近答案。',
    tone: '#f7f6f3',
  },
  {
    id: 'i-04',
    type: 'sketch',
    text: '',
    caption: '草图 · 三键遥控器（概念）',
    tone: '#e8e6e1',
  },
  {
    id: 'i-05',
    type: 'quote',
    text: '「Slow is smooth, and smooth is fast.」',
    caption: '—— 警队格言，也适用于写代码',
    tone: '#f5f5f7',
  },
  {
    id: 'i-06',
    type: 'photo',
    text: '',
    caption: '胶片 · 傍晚六点的地铁站',
    tone: '#dcd9d4',
  },
  {
    id: 'i-07',
    type: 'note',
    text: '好的工具应该像水：你感觉不到它，只感觉到自己在流动。',
    tone: '#f7f6f3',
  },
  {
    id: 'i-08',
    type: 'quote',
    text: '「把每一天都当作一件作品来对待。」',
    caption: '—— 最近的信条',
    tone: '#f5f5f7',
  },
  {
    id: 'i-09',
    type: 'sketch',
    text: '',
    caption: '草图 · 桌面小组件布局',
    tone: '#e8e6e1',
  },
  {
    id: 'i-10',
    type: 'note',
    text: '灵感不是等来的，是散步散来的。今天走了 4.2 公里，捡到两个好点子。',
    tone: '#f7f6f3',
  },
];
