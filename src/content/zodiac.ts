import type {Style} from '../domain/day'
export interface Zodiac {name:string; preference:Style; role:string; note:string}
export const zodiacs: readonly Zodiac[] = [
  {
    "name": "白羊",
    "preference": "攻坚",
    "role": "开局",
    "note": "先试一条没人走过的路，记得等队友。"
  },
  {
    "name": "金牛",
    "preference": "回味",
    "role": "补给",
    "note": "去熟悉的小店，点一样没吃过的。"
  },
  {
    "name": "双子",
    "preference": "即兴",
    "role": "提问",
    "note": "今天轮到你问“要不换个玩法”。"
  },
  {
    "name": "巨蟹",
    "preference": "合拍",
    "role": "照应",
    "note": "给第一次来的人留一个容易接的话题。"
  },
  {
    "name": "狮子",
    "preference": "攻坚",
    "role": "带队",
    "note": "你来破冰，下一步交给别人选。"
  },
  {
    "name": "处女",
    "preference": "收尾",
    "role": "计时",
    "note": "允许地图上留一个问号。"
  },
  {
    "name": "天秤",
    "preference": "合拍",
    "role": "协调",
    "note": "列两个去处，邀请队友拍板。"
  },
  {
    "name": "天蝎",
    "preference": "沉浸",
    "role": "找线索",
    "note": "再看看那扇一直没打开的门。"
  },
  {
    "name": "射手",
    "preference": "探路",
    "role": "探索",
    "note": "今天只标回程点，其他的随缘。"
  },
  {
    "name": "摩羯",
    "preference": "收尾",
    "role": "排程",
    "note": "在计划里认真排一段空白。"
  },
  {
    "name": "水瓶",
    "preference": "即兴",
    "role": "提案",
    "note": "试一套你没见过别人用的搭配。"
  },
  {
    "name": "双鱼",
    "preference": "轻装",
    "role": "记录",
    "note": "给今晚拍到的一束光取个名字。"
  }
]
