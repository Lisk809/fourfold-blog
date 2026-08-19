export interface Sticker {
  id: string;
  name: string;
  /** 占位用 Unicode emoji（图片未提供时） */
  emoji?: string;
  /** 图片表情：public/stickers/ 下的路径（用户提供文件后启用） */
  src?: string;
}

/**
 * 内置表情包（占位版）：
 * 目前使用 Unicode emoji。拿到表情包图片后，把图片放入 public/stickers/，
 * 并将对应条目改为 src 形式：
 *   { id: 's-heart', name: '爱心', src: '/stickers/heart.png' }
 * 提交内容里图片表情会以 Markdown 图片语法存储：![爱心](/stickers/heart.png)
 */
export const STICKERS: Sticker[] = [
  { id: 's-grin', name: '大笑', emoji: '😄' },
  { id: 's-joy', name: '笑哭', emoji: '😂' },
  { id: 's-lol', name: '笑死', emoji: '🤣' },
  { id: 's-smile', name: '微笑', emoji: '😊' },
  { id: 's-wink', name: '眨眼', emoji: '😉' },
  { id: 's-cool', name: '酷', emoji: '😎' },
  { id: 's-love', name: '爱心', emoji: '❤️' },
  { id: 's-kiss', name: '亲亲', emoji: '😘' },
  { id: 's-blush', name: '害羞', emoji: '🥰' },
  { id: 's-cry', name: '大哭', emoji: '😭' },
  { id: 's-sad', name: '难过', emoji: '😢' },
  { id: 's-angry', name: '生气', emoji: '😠' },
  { id: 's-shock', name: '震惊', emoji: '😱' },
  { id: 's-thinking', name: '思考', emoji: '🤔' },
  { id: 's-ok', name: 'OK', emoji: '👌' },
  { id: 's-thumbs', name: '赞', emoji: '👍' },
  { id: 's-heart-eyes', name: '喜欢', emoji: '😍' },
  { id: 's-sleep', name: '困', emoji: '😴' },
  { id: 's-tired', name: '累', emoji: '🥱' },
  { id: 's-dog', name: '狗', emoji: '🐶' },
  { id: 's-cat', name: '猫', emoji: '🐱' },
  { id: 's-bear', name: '熊', emoji: '🐻' },
  { id: 's-rabbit', name: '兔', emoji: '🐰' },
  { id: 's-flower', name: '花', emoji: '🌸' },
  { id: 's-sun', name: '太阳', emoji: '☀️' },
  { id: 's-rain', name: '雨', emoji: '🌧️' },
  { id: 's-coffee', name: '咖啡', emoji: '☕' },
  { id: 's-fire', name: '火', emoji: '🔥' },
  { id: 's-star', name: '星星', emoji: '⭐' },
  { id: 's-party', name: '庆祝', emoji: '🎉' },
];
