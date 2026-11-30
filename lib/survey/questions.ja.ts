/**
 * 일본어 문항 문구. 일본 10~20대 친구끼리 タメ口로 놀리는 톤으로 새로 썼다 (한국어 직역 아님).
 * 각 선택지의 "결"(캐릭터 파츠·카드 점수)은 같은 id의 한국어 선택지와 맞췄다.
 * q15 + q17 은 카드 칭호로 이어 붙는다 (예: "大混乱 専属芸人") → 괄호 없이 짧은 명사로.
 * 이름은 さん 없이 그대로 쓰고, 이름이 없을 때는 ○○.
 * 규칙은 questions.ts 의 "다른 언어" 주석을 본다.
 */
import type { QuestionLocale } from "./questions";

export const JA: QuestionLocale = {
  sections: { impression: "第一印象と今", personality: "性格", imagine: "もしも", year: "今年と来年", message: "ひとこと" },
  namePlaceholder: "○○",
  questions: {
    q1: {
      template: "{이름}の第一印象、正直どうだった？",
      options: {
        chic: "話しかけたら無視されそう",
        gentle: "優しそうではあった",
        smart: "勉強しかしてなさそう",
        bright: "声が一番デカかった",
        quirky: "変なやつだと思った（正解）",
      },
    },
    q2: {
      template: "{이름}と仲良くなるまで、どれくらいかかると思ってた？",
      options: {
        never: "一生仲良くなれないと思った",
        three_months: "3ヶ月は様子見してた",
        one_semester: "1学期ずっと気まずかった",
        one_week: "1週間あればいけると思った",
        instant: "初日からタメ口だった",
      },
    },
    q3: {
      template: "{이름}を動物にたとえると？",
      options: {
        dog: "犬（誰にでもついてく）",
        cat: "猫（呼んでも来ない）",
        rabbit: "うさぎ（ビビり）",
        bear: "クマ（冬眠中）",
        trex: "ティラノ（腕短い・短気）",
      },
    },
    q4: {
      template: "今となっては、{이름}って？",
      options: {
        quiet: "完全に小悪魔",
        warm: "意外と優しい（たまに）",
        funny: "意外とおもろい（無自覚）",
        clumsy: "意外とポンコツ（かなり）",
        same: "第一印象のまんま（異論なし）",
      },
    },
    q5: {
      template: "グループLINEでの{이름}は？",
      options: {
        mood_maker: "一人で連投するかまってちゃん",
        reactor: "「www」しか送らない",
        infobot: "急に謎の豆知識を投下",
        ghost: "既読スルーの達人",
        bungae: "深夜2時に「今から出れる？」",
      },
    },
    q6: {
      template: "{이름}が怒ったら？",
      options: {
        rarely: "怒らない（だから逆に怖い）",
        direct: "その場でズバッと言う",
        bottle: "笑顔で全部覚えてる",
        food: "ラーメンおごれば即解決",
        explode: "普通に爆発 💥",
      },
    },
    q7: {
      template: "{이름}に悩みを相談すると？",
      options: {
        listen: "全部聞く（そして忘れる）",
        empathy: "こっちより泣いてくれる",
        solution: "解決策を3行でくれる",
        angry_together: "こっちよりキレてくれる",
        laugh: "「ｗｗそれ悩み？」",
      },
    },
    q8: {
      template: "{이름}のテンショングラフは？",
      options: {
        always_max: "24時間フル充電",
        close_only: "仲いい人の前だけ爆上がり",
        rising: "夜10時から本気出す",
        flat: "常に省エネモード",
        roller: "1分ごとに変わる",
      },
    },
    q9: {
      template: "{이름}の一番の魅力は？",
      options: {
        looks: "顔（本人談）",
        kind: "優しさ（たまに）",
        lovely: "何してもかわいい（腹立つ）",
        funny: "天然のおもしろさ",
        cool: "カッコつけ（実際カッコいい）",
      },
    },
    q10: {
      template: "{이름}の意外なギャップは？",
      options: {
        kind: "実はツンデレ",
        smart: "たまに天才",
        funny: "一人のときの方がおもろい",
        charisma: "怒るとカリスマ全開",
        grit: "ハマったらとことんやる",
      },
    },
    q11: {
      template: "ゾンビが出たら{이름}は？",
      options: {
        leader: "勝手にリーダーやり出す",
        survivor: "ゴキブリ並みの生命力",
        first_out: "1話で退場",
        zombie_friend: "ゾンビと友達になる",
        napping: "ゾンビが来ても寝てる",
      },
    },
    q12: {
      template: "{이름}がYouTuberになったら？",
      options: {
        fashion: "GRWMで服自慢",
        mukbang: "モッパン（食べて終わる）",
        workout: "筋トレ（3日で終了）",
        variety: "バラエティ（3日で100万人）",
        godsaeng: "朝活Vlog（二度寝で終了）",
      },
    },
    q13: {
      template: "1日だけ{이름}と体が入れ替わったら？",
      options: {
        insider: "スマホでグルLINE荒らす",
        homebody: "体を借りて一日中寝る",
        homework: "宿題やってくれる（全部ミス）",
        treat: "人の金で焼肉",
        police: "鏡を見て悲鳴をあげる",
      },
    },
    q14: {
      template: "{이름}が1日100回言ってることは？",
      options: {
        hungry: "「お腹すいた」",
        go_home: "「帰りたい」",
        can_do: "「いける！」（いけない）",
        lol: "「草」（笑ってない）",
        yare: "「優勝」",
      },
    },
    q15: {
      template: "今年の{이름}をひとことで？",
      options: {
        survive: "ギリギリ生存",
        godsaeng: "エセ意識高い系",
        chaos: "大混乱",
        romance: "エモ過多",
        challenge: "無鉄砲",
      },
    },
    q16: {
      template: "今年の{이름}、一番変わったところは？",
      options: {
        brighter: "さらにうるさくなった",
        warmer: "大人になった（ほんの少し）",
        stronger: "メンタルが鋼になった",
        mature: "急に大人ぶり出した",
        cooler: "オシャレに目覚めた",
      },
    },
    q17: {
      template: "今年の{이름}は、どんな存在だった？",
      options: {
        role_model: "密かな憧れ",
        soulmate: "腐れ縁の相棒",
        comedian: "専属芸人",
        vitamin: "歩くビタミン",
        pillar: "困った時の保険",
      },
    },
    q18: {
      template: "来年の{이름}に望むことは？",
      options: {
        challenge: "頼むから何か挑戦して",
        godsaeng: "エセじゃなくガチで意識高く",
        rest: "とりあえずちゃんと寝て",
        love: "頼むから恋愛して",
        enjoy: "好きに生きて（事件は起こすな）",
      },
    },
    q19: { template: "今年の{이름}の伝説シーンは？", placeholder: "例：修学旅行のバスで寝言言ってたやつ" },
    q20: { template: "{이름}にひとこと！いじりOK、悪口はNG", placeholder: "40文字まで書けるよ" },
  },
};
