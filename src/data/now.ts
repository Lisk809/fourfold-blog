export interface NowData {
  updated: string;
  status: string[];
  music: {
    title: string;
    artist: string;
    album: string;
    tone: string;
  };
}

export const NOW: NowData = {
  updated: '2026-08-19',
  status: [
    '正在重读《百年孤独》，第二次读，想看看第一遍漏掉了什么',
    '学习 Rust 的所有权与借用，写了一个用不上的命令行工具',
    '把博客从「一个页面」改成了「四种风格」，乐在其中',
  ],
  music: {
    title: '夜色温柔',
    artist: '旅行者唱片',
    album: '深夜电台 Vol.3',
    tone: '#8e7cc3',
  },
};
