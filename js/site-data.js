/**
 * 讲舞堂 (JIANG WU TANG) 全站内容与素材配置文件
 * --------------------------------------------------------------------------
 * 后期调整说明：
 * 1. 所有图片统一存放在 ./assets/images/ 目录下，直接替换同名图片即可自动生效；
 * 2. fanStory 控制首页「滚动展开扇形卡片」的图片与三段式故事文案；
 * 3. showcaseItems 同时驱动「学员风采 3D 环形画廊」与下方分类作品墙（共 12 组舞美混排）。
 */

window.SITE_DATA = {
  brand: {
    name: "讲舞堂",
    englishName: "JIANG WU TANG ART ACADEMY",
    slogan: "让热爱 成为你的作品",
    subSlogan: "舞蹈与美术课程",
    phone: "400-860-2026",
    wechat: "JiangWuTang_Art",
    hours: "周二至周日 09:30 - 21:00（周一教研闭馆）",
    campuses: [
      {
        id: "flagship",
        name: "旗舰美学中心校区",
        address: "艺术创意产业园 A区 3号独栋美学馆（地铁2号线直达）",
        area: "2,400㎡ 剧场级舞房 & 天光画室",
        phone: "010-8590-6688"
      },
      {
        id: "theater",
        name: "南山剧场分校区",
        address: "南山文化艺术中心东翼 2F-3F",
        area: "1,500㎡ 专业排练厅 & 当代美育工坊",
        phone: "010-8590-7799"
      }
    ]
  },

  // 首页：滚动展开扇形卡片故事（「日常练习 → 排练或创作 → 成果展示」）
  fanStory: {
    kicker: "GROWTH STORY · 从练习到作品",
    headline: "每一次练习，\n都在走向你的舞台与展墙",
    description:
      "在讲舞堂，我们不复制流水线式的速成模板。从阳光把杆与石膏写生的第一堂基本功，到剧目呼吸与油彩肌理的反复打磨，直至站上年度大剧场聚光灯下、将画作挂上美术馆展墙——让每一份热爱真正成为作品。",
    steps: [
      {
        index: "01",
        label: "日常练习",
        detail: "科学把杆正位与自然天光写生，稳扎稳打唤醒身体感知与艺术眼界"
      },
      {
        index: "02",
        label: "排练与创作",
        detail: "小班导师手把手雕琢独舞身韵、油画色彩层次与水墨笔意表达"
      },
      {
        index: "03",
        label: "成果展示",
        detail: "登上千人专业剧场年度公演，参展美术馆学员联展并装裱珍藏"
      }
    ],
    // 贯穿始终的主卡（斜卡入场 → 扇形居中主视觉 → 收拢后平滑右移放大）
    leadCard: {
      phase: "03 · 成果展示",
      title: "《朱砂·破茧》年度剧场公演",
      subtitle: "千人剧院专业舞美 · 让热爱闪耀聚光灯下",
      image: "./assets/images/showcase-stage.jpg"
    },
    // 从主卡背后扇形展开的 4 张叙事副卡（左两张对应「练习」，右两张对应「排练/创作」）
    companionCards: [
      {
        slot: "left-outer",
        phase: "01 · 日常练习",
        title: "晨光把杆形体基训",
        image: "./assets/images/dance-ballet.jpg"
      },
      {
        slot: "left-inner",
        phase: "01 · 日常练习",
        title: "古典石膏光影写生",
        image: "./assets/images/art-sketch.jpg"
      },
      {
        slot: "right-inner",
        phase: "02 · 排练打磨",
        title: "中国舞水袖剧目精修",
        image: "./assets/images/dance-classical.jpg"
      },
      {
        slot: "right-outer",
        phase: "02 · 潜心创作",
        title: "天光画室厚涂油画",
        image: "./assets/images/art-oil.jpg"
      }
    ]
  },

  // 舞蹈课程列表 (dance.html 及首页精选使用)
  danceCourses: [
    {
      id: "dance-classical",
      title: "中国舞与古典身韵",
      category: "classical",
      audienceTag: "少儿进阶 / 成人修养",
      badge: "王牌课程",
      ageRange: "6-16岁 · 成人零基础/进阶",
      duration: "90分钟 / 节 · 10人小班",
      schedule: "周三/周五晚 · 周六日全天",
      image: "./assets/images/dance-classical.jpg",
      summary: "以气韵生动的东方身体美学为核心，融合古典舞基训、身韵呼吸、水袖与扇舞剧目排练，雕琢挺拔仪态与古典文化底蕴。",
      highlights: ["身韵呼吸提沉", "软开度科学训练", "经典剧目独舞/群舞", "年度剧场公演"]
    },
    {
      id: "dance-ballet",
      title: "学院派芭蕾形体与足尖",
      category: "ballet",
      audienceTag: "少儿考级 / 成人形体",
      badge: "气质塑形",
      ageRange: "5-15岁 · 成人优雅形体班",
      duration: "90分钟 / 节 · 8-12人小班",
      schedule: "周二/周四晚 · 周六日全天",
      image: "./assets/images/dance-ballet.jpg",
      summary: "遵循严谨科学的俄派与英皇芭蕾训练体系，从把杆地面基础到足尖控制与古典变奏，塑造修长肌肉线条与高贵舞台风范。",
      highlights: ["把杆骨骼正位", "核心与延伸控制", "足尖基础与变奏", "国际芭蕾考级衔接"]
    },
    {
      id: "dance-contemporary",
      title: "现代舞与肢体剧场编创",
      category: "contemporary",
      audienceTag: "青少年 / 成人进阶 / 艺考",
      badge: "先锋表达",
      ageRange: "12岁以上 · 青年舞者与艺术爱好者",
      duration: "105分钟 / 节 · 10人工作坊",
      schedule: "周五晚 · 周日下午",
      image: "./assets/images/dance-contemporary.jpg",
      summary: "打破程式化动作束缚，通过地面技术、重心流动、接触即兴与音乐叙事，唤醒身体的敏锐感知，让每一次呼吸都化为独一无二的身体作品。",
      highlights: ["地面流转技术", "即兴与空间构图", "原创剧目编导", "艺考现代舞剧目定制"]
    },
    {
      id: "dance-kids",
      title: "少儿舞蹈美育启蒙",
      category: "kids",
      audienceTag: "少儿启蒙 (4-9岁)",
      badge: "零压启蒙",
      ageRange: "4-6岁启蒙段 · 7-9岁基础段",
      duration: "75分钟 / 节 · 双师陪伴",
      schedule: "周四至周日多时段可选",
      image: "./assets/images/dance-kids.jpg",
      summary: "拒绝机械枯燥的强制压腿，顺应少儿骨骼发育规律，将音乐律动、情境想象与柔韧度启蒙自然融合，守护孩子对舞蹈最初的热爱。",
      highlights: ["遵循生长发育保护", "节奏感与表现力", "趣味情境编舞", "自信舞台初体验"]
    },
    {
      id: "dance-intensive",
      title: "舞蹈艺考与剧目大师课",
      category: "exam",
      audienceTag: "艺考集训 / 1对1精修",
      badge: "升学定制",
      ageRange: "13-18岁艺考生 · 剧目参赛学员",
      duration: "120分钟 / 节 · 1对1或4人精品组",
      schedule: "预约制排课 · 寒暑假集训营",
      image: "./assets/images/card-dance.jpg",
      summary: "由专业舞蹈院校背景导师团队领衔，围绕软开度技术技巧、个人独舞剧目量身编排、即兴模仿及舞台镜头感进行全流程闭环打磨。",
      highlights: ["独舞剧目量身定制", "技术技巧突破", "模拟考场全真测评", "桃李杯/荷花奖剧目指导"]
    }
  ],

  // 美术课程列表 (art.html 及首页精选使用)
  artCourses: [
    {
      id: "art-sketch",
      title: "学院派素描与古典造型",
      category: "academic",
      audienceTag: "青少年 / 成人零基础至进阶",
      badge: "造型根基",
      ageRange: "10岁以上 · 青少年及成人",
      duration: "120分钟 / 节 · 8人画室小班",
      schedule: "周三/周五晚 · 周六日全天",
      image: "./assets/images/art-sketch.jpg",
      summary: "从几何体、静物写生到古典石膏像与人物肖像，深入理解光影秩序、空间透视与解剖结构，建立扎实而敏锐的艺术观察方法。",
      highlights: ["真石膏与自然光写生", "结构透视与明暗塑造", "木炭/铅笔/色粉多媒介", "1对1改画与示范"]
    },
    {
      id: "art-oil",
      title: "油画与丙烯色彩研习工坊",
      category: "painting",
      audienceTag: "成人艺术修养 / 青少年创作",
      badge: "人气首选",
      ageRange: "12岁以上 · 成人零基础友好",
      duration: "150分钟 / 节 · 含专业画材",
      schedule: "周二至周日自由约课",
      image: "./assets/images/art-oil.jpg",
      summary: "在阳光充沛的专业画室中研习古典罩染与现代厚涂肌理，从莫奈、塞尚的色彩逻辑出发，独立完成可装裱收藏的架上油画作品。",
      highlights: ["进口亚麻画布与颜料全包", "色彩冷暖与刮刀肌理", "静物/风景/抽象多元主题", "作品专业装裱与参展"]
    },
    {
      id: "art-ink",
      title: "当代水墨与东方书画美学",
      category: "oriental",
      audienceTag: "少儿国风 / 成人雅集",
      badge: "东方意境",
      ageRange: "7-15岁少儿段 · 成人书画班",
      duration: "120分钟 / 节 · 8人静心班",
      schedule: "周四晚 · 周六/周日上午",
      image: "./assets/images/art-ink.jpg",
      summary: "取法宋元山水花鸟意趣，融合当代重彩矿物色与实验水墨表达，在宣纸、笔锋与墨韵流淌之间涵养审美品格与专注定力。",
      highlights: ["传统工笔与写意兼修", "天然矿物色与宣纸体验", "书法线条审美筑基", "节气主题书画雅集"]
    },
    {
      id: "art-atelier",
      title: "少儿创意美育与综合材料",
      category: "kids",
      audienceTag: "少儿美育 (4-11岁)",
      badge: "想象力培养",
      ageRange: "4-6岁感知班 · 7-11岁创想班",
      duration: "90分钟 / 节 · 含全套综合媒材",
      schedule: "周三至周日多时段",
      image: "./assets/images/art-atelier.jpg",
      summary: "摒弃千篇一律的简笔画临摹，引导孩子接触重彩油画棒、水彩、版画、泥塑与天然植物材料，将天马行空的观察转化为立体的艺术语言。",
      highlights: ["拒绝模板化代笔", "绘画+雕塑立体建构", "美术馆名画鉴赏导读", "入选年度少儿双年展"]
    },
    {
      id: "art-portfolio",
      title: "艺术升学与个人作品集指导",
      category: "portfolio",
      audienceTag: "美术联考 / 国际艺术作品集",
      badge: "名校导师",
      ageRange: "14-22岁艺术升学及跨界创作者",
      duration: "150分钟 / 节 · 导师制规划",
      schedule: "预约制定制课表",
      image: "./assets/images/card-art.jpg",
      summary: "针对美术中考/联考及海外艺术院校申请，提供从基础造型强化、观念视觉实验、跨媒介装置到个人作品集排版叙事的全案指导。",
      highlights: ["美院硕士导师1对1督导", "跨媒介实验创作", "策展思维与排版视觉", "模拟评审答辩辅导"]
    }
  ],

  // 学员风采与舞台画展案例 (12 组舞美混排：驱动 showcase.html 顶部 3D 环形画廊 + 下方展厅网格 + 首页精选)
  showcaseItems: [
    {
      id: "show-1",
      title: "《朱砂·破茧》年度剧场舞剧公演",
      category: "dance",
      categoryLabel: "舞台掠影 · 舞蹈剧场",
      author: "古典舞与现代舞高阶研修班",
      mentor: "指导导师：林知夏（舞蹈艺术总监）",
      year: "2026 秋季大剧场专场",
      wide: true,
      image: "./assets/images/showcase-stage.jpg",
      story: "历时五个月排练打磨，36名不同年龄段的讲舞堂学员登上专业大剧场舞台，以流动的绯红长绸与张力十足的肢体语言诠释生命破茧瞬间。"
    },
    {
      id: "show-2",
      title: "《柿林秋色与古典石膏》静物组画",
      category: "art",
      categoryLabel: "画室展厅 · 架上绘画",
      author: "周予安 · 14岁（学院造型班）",
      mentor: "指导导师：陈墨白（美术教研总监）",
      year: "2026 秋季联展金奖",
      wide: false,
      image: "./assets/images/card-art.jpg",
      story: "通过对画室自然天光下石膏像与秋柿枝叶的长期观察，将古典素描的体积感与温润的暖灰色调融为一体。"
    },
    {
      id: "show-3",
      title: "《惊鸿袖》中国古典舞独舞",
      category: "dance",
      categoryLabel: "舞台掠影 · 中国古典舞",
      author: "沈星遥 · 15岁（剧目精修班）",
      mentor: "指导导师：林知夏",
      year: "市级青少年艺术展演一等奖",
      wide: false,
      image: "./assets/images/dance-classical.jpg",
      story: "在传统水袖技法中融入当代呼吸节奏，腾跃与回眸之间尽显东方古典舞刚柔并济的气韵。"
    },
    {
      id: "show-4",
      title: "《流光山岚》布面厚涂油画",
      category: "art",
      categoryLabel: "画室展厅 · 油画色彩",
      author: "苏婉清 · 成人油画周末研修班",
      mentor: "指导导师：陈墨白",
      year: "60×80cm 亚麻布面油画",
      wide: false,
      image: "./assets/images/art-oil.jpg",
      story: "零基础入学第九个月独立创作完成，运用刮刀厚涂技法捕捉午后植物与光影的律动，现装裱收藏于学员家中客厅。"
    },
    {
      id: "show-5",
      title: "《生长·万物有灵》年度艺术联展",
      category: "exhibition",
      categoryLabel: "年度策展 · 美术馆现场",
      author: "少儿与成人美术部 128件原作参展",
      mentor: "策展团队：讲舞堂美育教研组",
      year: "2026 美术馆公开展览",
      wide: true,
      image: "./assets/images/showcase-exhibition.jpg",
      story: "我们将学员的每一幅习作视为真正的艺术品——专业画框装裱、美术馆轨道射灯布展、独立作品签与开幕导览，让热爱真正成为被看见的作品。"
    },
    {
      id: "show-6",
      title: "《无重力独白》现代舞剧场",
      category: "dance",
      categoryLabel: "舞台掠影 · 当代现代舞",
      author: "许知微 · 成人现代舞工作坊",
      mentor: "指导导师：顾言深",
      year: "黑匣子剧场季度展演",
      wide: false,
      image: "./assets/images/dance-contemporary.jpg",
      story: "下班后的舞蹈排练厅是重拾自我的精神剧场，在聚光灯下完成人生第一支原创独舞片段。"
    },
    {
      id: "show-7",
      title: "《朱墨山河》当代实验水墨",
      category: "art",
      categoryLabel: "画室展厅 · 东方水墨",
      author: "陆景行 · 11岁（东方书画班）",
      mentor: "指导导师：宋清禾",
      year: "手工宣纸 · 松烟墨与天然朱砂",
      wide: false,
      image: "./assets/images/art-ink.jpg",
      story: "以大笔浓墨与天然朱砂矿色碰撞，兼具少年直觉的洒脱力量与传统笔墨的留白意趣。"
    },
    {
      id: "show-8",
      title: "《晨光把杆》学院芭蕾汇报",
      category: "dance",
      categoryLabel: "舞台掠影 · 学院派芭蕾",
      author: "芭蕾形体与足尖二阶班",
      mentor: "指导导师：温舒窈",
      year: "旗舰校区1号阳光舞房",
      wide: false,
      image: "./assets/images/dance-ballet.jpg",
      story: "不急于求成的每一天把杆擦地与立半脚尖，沉淀出舞台上从容自信的优雅姿态。"
    },
    {
      id: "show-9",
      title: "《美第奇光影研习》古典素描",
      category: "art",
      categoryLabel: "画室展厅 · 学院素描",
      author: "韩牧野 · 16岁（美术升学班）",
      mentor: "指导导师：陈墨白",
      year: "4开康颂素描纸 · 木炭条",
      wide: false,
      image: "./assets/images/art-sketch.jpg",
      story: "12课时长期深入写生，精准捕捉古典雕塑的体块转折与微妙的暗部反光层次。"
    },
    {
      id: "show-10",
      title: "《春芽律动》少儿美育舞蹈汇演",
      category: "dance",
      categoryLabel: "舞台掠影 · 少儿启蒙",
      author: "少儿舞蹈美育 6-8岁启蒙班",
      mentor: "指导导师：温舒窈",
      year: "2026 夏季亲子艺术开放日",
      wide: false,
      image: "./assets/images/dance-kids.jpg",
      story: "在自然舒展的呼吸与趣味情境编舞中，记录孩子们纯粹快乐的第一次公开登台。"
    },
    {
      id: "show-11",
      title: "《暖阳画架》综合材料写生联作",
      category: "art",
      categoryLabel: "画室展厅 · 综合媒材",
      author: "林小满 · 9岁（少儿创想班）",
      mentor: "指导导师：宋清禾",
      year: "亚麻画布 · 丙烯与矿物肌理",
      wide: false,
      image: "./assets/images/art-atelier.jpg",
      story: "将柿枝果实的鲜活橙红与砂岩肌理结合，展现出儿童敏锐而充满生命力的色彩直觉。"
    },
    {
      id: "show-12",
      title: "《呼吸之间》成人现代芭蕾掠影",
      category: "dance",
      categoryLabel: "舞台掠影 · 成人形体剧场",
      author: "成人优雅芭蕾晚间研修班",
      mentor: "指导导师：林知夏",
      year: "2026 岁末剧场沙龙",
      wide: false,
      image: "./assets/images/card-dance.jpg",
      story: "褪去白日的忙碌与喧嚣，在追光与古典弦乐之中找回舒展挺拔的身体线条。"
    }
  ],

  // 核心导师团队介绍
  mentors: [
    {
      name: "林知夏",
      role: "舞蹈艺术总监 · 古典舞/剧目编导",
      alma: "毕业于北京舞蹈学院中国古典舞系 · 11年一线教学与剧场编导经验",
      bio: "曾任省级歌舞剧院首席舞者，擅长将专业院团的科学训练体系转化为适合少儿与成人的阶梯式课堂，执导学员剧目多次斩获省市级展演金奖。",
      image: "./assets/images/dance-classical.jpg"
    },
    {
      name: "陈墨白",
      role: "美术教研总监 · 油画与古典造型导师",
      alma: "中央美术学院油画系硕士 · 青年艺术家、独立策展人",
      bio: "作品多次入选国家级青年美展并被机构收藏。主张“像艺术家一样观察而非像机器一样描摹”，累计辅导百余名学员考入国内外知名艺术院校。",
      image: "./assets/images/art-oil.jpg"
    },
    {
      name: "温舒窈",
      role: "芭蕾与少儿美育主管导师",
      alma: "上海戏剧学院舞蹈学院学士 · 英国皇家舞蹈学院(RAD)注册教师",
      bio: "深耕少儿骨骼发育保护与优雅形体训练，课堂兼具严谨规范与温暖亲和力，深受4-15岁学员与家长信赖。",
      image: "./assets/images/dance-ballet.jpg"
    },
    {
      name: "宋清禾",
      role: "东方水墨与少儿综合美育导师",
      alma: "中国美术学院中国画学院硕士 · 少儿美术馆公教顾问",
      bio: "致力于传统书画的当代表达与儿童创造力保护，擅长引导孩子从自然万物与东方节气中汲取色彩与线条灵感。",
      image: "./assets/images/art-ink.jpg"
    }
  ],

  // 预约常见问题
  faqs: [
    {
      q: "完全零基础（成人或孩子）可以预约体验课吗？",
      a: "完全可以。联系校区时，教务顾问会根据年龄和基础，为您匹配适合的启蒙或零基础体验课。"
    },
    {
      q: "参加舞蹈或美术体验课需要自己准备舞鞋、画具吗？",
      a: "美术体验课无需携带任何工具，画室免费提供全套进口画布、宣纸、颜料及围裙；舞蹈体验课建议穿着舒适有弹性的运动服或练功服，校区备有全新消毒防滑袜供体验使用。"
    },
    {
      q: "一节体验课时长是多久？包含哪些环节？",
      a: "单节体验课时长约 60–90 分钟，包含：10分钟校区美学空间导览与身体/审美评估、45–60分钟沉浸式实景课堂体验（美术课可现场带走一幅完整小品）、15分钟主讲导师1对1学习规划反馈。"
    },
    {
      q: "平时工作或学业繁忙，请假如何补课？",
      a: "我们采用灵活的小班学分与教务预约制。提前24小时请假不扣课时，可在同级别平行班级预约补课或参加月末专项强化工作坊。"
    }
  ]
};
