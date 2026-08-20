export interface Photo {
  id: string;
  title: string;
  /** 拍摄日期 */
  date: string;
  location?: string;
  camera?: string;
  lens?: string;
  aperture?: string;
  shutter?: string;
  iso?: string;
  /** 胶片型号 */
  film?: string;
  /** 作品说明（摄影杂志风） */
  description: string;
  /** 精选大图 */
  featured?: boolean;
  /** 占位色调（未提供图片时显示） */
  tone: string;
  /** 图片路径：public/photos/ 下，提供后启用 */
  src?: string;
}

/**
 * 摄影作品集（占位版）：
 * 图片放入 public/photos/ 后给对应条目加 src 字段即可；
 * 未提供图片时页面显示胶片色调占位块，排版与参数不变。
 */
export const PHOTOS: Photo[] = [
  {
    id: 'p-01',
    title: '雨后的站台',
    date: '2026-07',
    location: '城市 · 通勤线',
    camera: 'Olympus OM-1',
    lens: '50mm f/1.8',
    aperture: 'f/2.8',
    shutter: '1/250s',
    iso: 'ISO 400',
    film: 'Kodak Portra 400',
    description:
      '雨刚停，站台反着天光。等了七分钟，才等到一个人恰好站在光里。胶片的好处是：你知道这一格只有一次机会。',
    featured: true,
    tone: '#d6dde4',
  },
  {
    id: 'p-02',
    title: '午后 · 参道',
    date: '2026-06',
    location: '山间神社',
    camera: 'Contax T2',
    lens: '35mm f/2.8',
    aperture: 'f/4',
    shutter: '1/500s',
    iso: 'ISO 200',
    film: 'Fujifilm C200',
    description:
      '蝉鸣把午后拉得很长。参道尽头的光漏下来，像谁把时间调慢了半拍。这张拍了三卷里最好的一张。',
    featured: true,
    tone: '#e3ddc8',
  },
  {
    id: 'p-03',
    title: '猫的哲学',
    date: '2026-07',
    location: '巷口',
    camera: 'Olympus OM-1',
    lens: '50mm f/1.8',
    aperture: 'f/1.8',
    shutter: '1/125s',
    iso: 'ISO 400',
    film: 'Kodak Gold 200',
    description:
      '它看了我一眼，然后决定无视我。猫永远是对的——这句话我已经在随笔里写过一次了。',
    tone: '#e8e0d0',
  },
  {
    id: 'p-04',
    title: '末班地铁',
    date: '2026-05',
    location: '城市 · 地下',
    camera: 'Fujifilm X100VI',
    lens: '23mm f/2',
    aperture: 'f/2',
    shutter: '1/60s',
    iso: 'ISO 1600',
    film: '——',
    description:
      '车厢空了，灯还亮着。通勤的人把疲惫留在了座位上，我把这一格留给了他们。',
    tone: '#cfd3d9',
  },
  {
    id: 'p-05',
    title: '窗边的光',
    date: '2026-04',
    location: '家中书房',
    camera: 'Olympus OM-1',
    lens: '50mm f/1.8',
    aperture: 'f/2.8',
    shutter: '1/60s',
    iso: 'ISO 200',
    film: 'Ilford HP5 Plus',
    description:
      '下午四点的光，是黑白的。书、茶杯、影子，各就各位。黑白胶片教会我：颜色少一点，形状就多一点。',
    tone: '#d9d9d4',
  },
  {
    id: 'p-06',
    title: '旧书店',
    date: '2026-03',
    location: '老城区',
    camera: 'Contax T2',
    lens: '35mm f/2.8',
    aperture: 'f/2.8',
    shutter: '1/30s',
    iso: 'ISO 400',
    film: 'Kodak Portra 400',
    description:
      '老板说这本书放了十二年没人翻。我买了下来——有时候拍照和买书一样，都是替时间做个见证。',
    tone: '#e0d8c8',
  },
  {
    id: 'p-07',
    title: '海的呼吸',
    date: '2026-02',
    location: '海边',
    camera: 'Fujifilm X100VI',
    lens: '23mm f/2',
    aperture: 'f/8',
    shutter: '1/1000s',
    iso: 'ISO 200',
    film: '——',
    description:
      '海没有表情，但每一秒都在变。蹲在礁石上拍了一卷，最后留下的只有这一张——浪退去的那一瞬。',
    tone: '#d4dde0',
  },
  {
    id: 'p-08',
    title: '雨停之后',
    date: '2026-01',
    location: '街道',
    camera: 'Olympus OM-1',
    lens: '50mm f/1.8',
    aperture: 'f/4',
    shutter: '1/250s',
    iso: 'ISO 400',
    film: 'Fujifilm C200',
    description:
      '积水里的倒影比天空本身更接近天空。低头拍照的人，偶尔能捡到另一个世界。',
    tone: '#d8dde0',
  },
  {
    id: 'p-09',
    title: '天台黄昏',
    date: '2025-12',
    location: '城市 · 天台',
    camera: 'Contax T2',
    lens: '35mm f/2.8',
    aperture: 'f/5.6',
    shutter: '1/500s',
    iso: 'ISO 200',
    film: 'Kodak Gold 200',
    description:
      '黄昏是免费的，天台也是。日落每天都有，但这一天的这一场，只属于按下快门的人。',
    tone: '#e6d9c2',
  },
  {
    id: 'p-10',
    title: '外婆的厨房',
    date: '2025-11',
    location: '老家',
    camera: 'Olympus OM-1',
    lens: '50mm f/1.8',
    aperture: 'f/2',
    shutter: '1/60s',
    iso: 'ISO 400',
    film: 'Kodak Portra 400',
    description:
      '蒸汽、油香、围裙上的面粉。数码相机能拍清一切，但只有胶片能拍出温度——我是这么跟外婆解释我为什么还在用老相机的。',
    tone: '#e6dcc8',
  },
];
