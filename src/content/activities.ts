import type { Style, Conflict } from '../domain/day'
export type Theme = 'gaming'|'tabletop'|'travel'|'work'|'social'|'entertainment'
export interface Activity { id:string; theme:Theme; name:string; minutes:number; tags:Style[]; conflict:Conflict; action:string; minPeople?:number; maxPeople?:number; setup?:number; play?:number; cleanup?:number }
export const activities: readonly Activity[] = [
  {
    "id": "G01",
    "theme": "gaming",
    "name": "开放世界地图探索",
    "minPeople": 1,
    "maxPeople": 1,
    "minutes": 30,
    "tags": [
      "探路",
      "沉浸"
    ],
    "conflict": "贪多",
    "action": "发现一个地标就存档"
  },
  {
    "id": "G02",
    "theme": "gaming",
    "name": "双人合作解谜",
    "minPeople": 2,
    "maxPeople": 2,
    "minutes": 45,
    "tags": [
      "合拍",
      "探路"
    ],
    "conflict": "包办",
    "action": "每过一关交换描述者"
  },
  {
    "id": "G03",
    "theme": "gaming",
    "name": "Roguelike 短挑战",
    "minPeople": 1,
    "maxPeople": 1,
    "minutes": 30,
    "tags": [
      "即兴",
      "攻坚"
    ],
    "conflict": "上头",
    "action": "只试一个流派"
  },
  {
    "id": "G04",
    "theme": "gaming",
    "name": "模拟经营",
    "minPeople": 1,
    "maxPeople": 1,
    "minutes": 20,
    "tags": [
      "轻装",
      "收尾"
    ],
    "conflict": "加码",
    "action": "只改一条街"
  },
  {
    "id": "G05",
    "theme": "gaming",
    "name": "FPS 休闲小局",
    "minPeople": 2,
    "maxPeople": 5,
    "minutes": 25,
    "tags": [
      "合拍",
      "即兴"
    ],
    "conflict": "攀比",
    "action": "一轮后轮换位置"
  },
  {
    "id": "G06",
    "theme": "gaming",
    "name": "策略战棋",
    "minPeople": 1,
    "maxPeople": 1,
    "minutes": 50,
    "tags": [
      "沉浸",
      "攻坚"
    ],
    "conflict": "死磕",
    "action": "一场战斗后复盘"
  },
  {
    "id": "G07",
    "theme": "gaming",
    "name": "MOBA 排位",
    "minPeople": 1,
    "maxPeople": 5,
    "minutes": 60,
    "tags": [
      "攻坚",
      "合拍"
    ],
    "conflict": "上头",
    "action": "预留结算时间，不开第二场"
  },
  {
    "id": "G08",
    "theme": "gaming",
    "name": "剧情旧存档",
    "minPeople": 1,
    "maxPeople": 1,
    "minutes": 30,
    "tags": [
      "回味",
      "沉浸"
    ],
    "conflict": "分心",
    "action": "读完一章"
  },
  {
    "id": "G09",
    "theme": "gaming",
    "name": "聚会派对小游戏",
    "minPeople": 3,
    "maxPeople": 8,
    "minutes": 20,
    "tags": [
      "即兴",
      "轻装"
    ],
    "conflict": "赶场",
    "action": "选一种模式玩到底"
  },
  {
    "id": "B01",
    "theme": "tabletop",
    "name": "合作探案",
    "minPeople": 2,
    "maxPeople": 5,
    "minutes": 50,
    "setup": 10,
    "play": 35,
    "cleanup": 5,
    "tags": [
      "探路",
      "合拍"
    ],
    "conflict": "包办",
    "action": "无淘汰。每人先读一条线索"
  },
  {
    "id": "B02",
    "theme": "tabletop",
    "name": "合作拼图",
    "minPeople": 2,
    "maxPeople": 6,
    "minutes": 30,
    "setup": 5,
    "play": 20,
    "cleanup": 5,
    "tags": [
      "合拍",
      "轻装"
    ],
    "conflict": "分心",
    "action": "无需发言，无淘汰"
  },
  {
    "id": "B03",
    "theme": "tabletop",
    "name": "轻量派对联想",
    "minPeople": 4,
    "maxPeople": 10,
    "minutes": 25,
    "setup": 5,
    "play": 15,
    "cleanup": 5,
    "tags": [
      "即兴",
      "轻装"
    ],
    "conflict": "攀比",
    "action": "需要发言，允许跳过题目"
  },
  {
    "id": "B04",
    "theme": "tabletop",
    "name": "隐藏身份推理",
    "minPeople": 6,
    "maxPeople": 10,
    "minutes": 50,
    "setup": 10,
    "play": 35,
    "cleanup": 5,
    "tags": [
      "沉浸",
      "即兴"
    ],
    "conflict": "赶场",
    "action": "另需 1 位主持，含发言、欺骗与淘汰"
  },
  {
    "id": "B05",
    "theme": "tabletop",
    "name": "德式资源经营",
    "minPeople": 2,
    "maxPeople": 4,
    "minutes": 120,
    "setup": 20,
    "play": 90,
    "cleanup": 10,
    "tags": [
      "攻坚",
      "沉浸"
    ],
    "conflict": "死磕",
    "action": "大桌、有人会教，间接竞争"
  },
  {
    "id": "B06",
    "theme": "tabletop",
    "name": "双人抽象对弈",
    "minPeople": 2,
    "maxPeople": 2,
    "minutes": 30,
    "setup": 5,
    "play": 20,
    "cleanup": 5,
    "tags": [
      "攻坚",
      "回味"
    ],
    "conflict": "上头",
    "action": "直接对抗，双方接受才开"
  },
  {
    "id": "B07",
    "theme": "tabletop",
    "name": "单人拼板",
    "minPeople": 1,
    "maxPeople": 1,
    "minutes": 18,
    "setup": 3,
    "play": 12,
    "cleanup": 3,
    "tags": [
      "轻装",
      "收尾"
    ],
    "conflict": "贪多",
    "action": "安静可玩，自定结束点"
  },
  {
    "id": "B08",
    "theme": "tabletop",
    "name": "卡牌构筑",
    "minPeople": 2,
    "maxPeople": 4,
    "minutes": 60,
    "setup": 15,
    "play": 40,
    "cleanup": 5,
    "tags": [
      "攻坚",
      "即兴"
    ],
    "conflict": "加码",
    "action": "有对抗，每轮允许查规则"
  },
  {
    "id": "B09",
    "theme": "tabletop",
    "name": "叙事冒险续局",
    "minPeople": 2,
    "maxPeople": 5,
    "minutes": 100,
    "setup": 15,
    "play": 75,
    "cleanup": 10,
    "tags": [
      "回味",
      "沉浸"
    ],
    "conflict": "分心",
    "action": "需要原存档及参与者同意"
  },
  {
    "id": "T01",
    "theme": "travel",
    "name": "街区漫游",
    "minutes": 60,
    "tags": [
      "探路",
      "即兴"
    ],
    "conflict": "贪多",
    "action": "改成一处室内空间"
  },
  {
    "id": "T02",
    "theme": "travel",
    "name": "看一场小展",
    "minutes": 60,
    "tags": [
      "沉浸",
      "探路"
    ],
    "conflict": "分心",
    "action": "核对开放和预约，未确认则保留为灵感"
  },
  {
    "id": "T03",
    "theme": "travel",
    "name": "老街美食重访",
    "minutes": 45,
    "tags": [
      "回味",
      "轻装"
    ],
    "conflict": "攀比",
    "action": "换一家已确认有位的近店"
  },
  {
    "id": "T04",
    "theme": "travel",
    "name": "自然步道体验",
    "minutes": 120,
    "tags": [
      "沉浸",
      "攻坚"
    ],
    "conflict": "上头",
    "action": "条件不合则取消该段，不用凶签催人赶路"
  },
  {
    "id": "T05",
    "theme": "travel",
    "name": "同伴共选一站",
    "minutes": 45,
    "tags": [
      "合拍",
      "即兴"
    ],
    "conflict": "包办",
    "action": "每人给一个选项，一起删到剩一个"
  },
  {
    "id": "T06",
    "theme": "travel",
    "name": "连赶三处拍照",
    "minutes": 90,
    "tags": [
      "收尾",
      "攻坚"
    ],
    "conflict": "赶场",
    "action": "只留最想去的一处，按实际新活动重算"
  },
  {
    "id": "T07",
    "theme": "travel",
    "name": "行程末日留白",
    "minutes": 30,
    "tags": [
      "收尾",
      "轻装"
    ],
    "conflict": "加码",
    "action": "保留返程余量，放弃临时加站"
  },
  {
    "id": "T08",
    "theme": "travel",
    "name": "住处附近慢休息",
    "minutes": 30,
    "tags": [
      "轻装",
      "回味"
    ],
    "conflict": "死磕",
    "action": "留在住处，不增加交通安排"
  },
  {
    "id": "W01",
    "theme": "work",
    "name": "调研一个新工具",
    "minutes": 25,
    "tags": [
      "探路",
      "即兴"
    ],
    "conflict": "分心",
    "action": "用同一份样例试一次"
  },
  {
    "id": "W02",
    "theme": "work",
    "name": "双人评审",
    "minutes": 30,
    "tags": [
      "合拍",
      "攻坚"
    ],
    "conflict": "包办",
    "action": "先复述对方最想解决的问题"
  },
  {
    "id": "W03",
    "theme": "work",
    "name": "清一项积压",
    "minutes": 15,
    "tags": [
      "收尾",
      "轻装"
    ],
    "conflict": "加码",
    "action": "只关掉一个待办"
  },
  {
    "id": "W04",
    "theme": "work",
    "name": "整理旧文档",
    "minutes": 40,
    "tags": [
      "回味",
      "沉浸"
    ],
    "conflict": "死磕",
    "action": "给下一位读者补一个例子"
  },
  {
    "id": "S01",
    "theme": "social",
    "name": "联系一位老朋友",
    "minutes": 5,
    "tags": [
      "回味",
      "轻装"
    ],
    "conflict": "攀比",
    "action": "发一个让你想起对方的东西"
  },
  {
    "id": "S02",
    "theme": "social",
    "name": "双人散步",
    "minutes": 30,
    "tags": [
      "探路",
      "合拍"
    ],
    "conflict": "赶场",
    "action": "轮流选下一个路口"
  },
  {
    "id": "S03",
    "theme": "social",
    "name": "小聚破冰",
    "minutes": 20,
    "tags": [
      "即兴",
      "合拍"
    ],
    "conflict": "包办",
    "action": "每人选一首歌，允许跳过"
  },
  {
    "id": "S04",
    "theme": "social",
    "name": "完成一次认真道谢",
    "minutes": 10,
    "tags": [
      "收尾",
      "沉浸"
    ],
    "conflict": "贪多",
    "action": "说清楚对方帮到你的一个细节"
  },
  {
    "id": "E01",
    "theme": "entertainment",
    "name": "试听新专辑",
    "minutes": 20,
    "tags": [
      "探路",
      "即兴"
    ],
    "conflict": "分心",
    "action": "不看评论，先听三首"
  },
  {
    "id": "E02",
    "theme": "entertainment",
    "name": "补完旧书一章",
    "minutes": 25,
    "tags": [
      "回味",
      "收尾"
    ],
    "conflict": "加码",
    "action": "合书时留一句感想"
  },
  {
    "id": "E03",
    "theme": "entertainment",
    "name": "和朋友看短片",
    "minutes": 30,
    "tags": [
      "合拍",
      "轻装"
    ],
    "conflict": "赶场",
    "action": "每人说一个记住的镜头"
  },
  {
    "id": "E04",
    "theme": "entertainment",
    "name": "学一小段旋律",
    "minutes": 20,
    "tags": [
      "沉浸",
      "攻坚"
    ],
    "conflict": "上头",
    "action": "录一次就收工"
  }
]
