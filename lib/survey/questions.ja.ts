/**
 * 일본어 문항 문구 (TODO: 아직 한국어 복사본 — 현지 문구로 바꿀 것).
 * 규칙은 questions.ts 의 "다른 언어" 주석을 본다.
 */
import type { QuestionLocale } from "./questions";

export const JA: QuestionLocale = {
  sections: { impression: "첫인상과 지금", personality: "성격", imagine: "만약에", year: "올해와 내년", message: "마음 전하기" },
  namePlaceholder: "○○",
  questions: {
    q1: {
      template: "{이름} 처음 봤을 때 솔직한 첫인상은?",
      options: {
        chic: "말 걸면 무시할 것 같았음",
        gentle: "순해 보이긴 했음",
        smart: "공부만 할 것 같았음",
        bright: "목소리 제일 컸음",
        quirky: "좀 이상한 애인 줄 (맞았음)",
      },
    },
    q2: {
      template: "{이름}{이랑/랑} 친해지는 데 얼마나 걸릴 줄 알았어?",
      options: {
        never: "평생 안 친해질 줄",
        three_months: "3달은 눈치 봤음",
        one_semester: "한 학기 내내 어색했음",
        one_week: "일주일이면 될 줄",
        instant: "처음 본 날 이미 반말함",
      },
    },
    q3: {
      template: "{이름}{을/를} 동물로 치면?",
      options: {
        dog: "강아지 (아무나 따라감)",
        cat: "고양이 (불러도 안 옴)",
        rabbit: "토끼 (겁 많음)",
        bear: "곰 (겨울잠 중)",
        trex: "티라노 (팔 짧고 성격 급함)",
      },
    },
    q4: {
      template: "지금 보니까 {이름}{은/는}?",
      options: {
        quiet: "소악마 그 자체",
        warm: "생각보다 착함 (가끔)",
        funny: "생각보다 웃김 (본인은 모름)",
        clumsy: "생각보다 허당 (많이)",
        same: "첫인상 그대로 (반박 불가)",
      },
    },
    q5: {
      template: "단톡방에서 {이름}{은/는}?",
      options: {
        mood_maker: "혼자 도배하는 관종",
        reactor: "ㅋㅋㅋ만 치는 리액션봇",
        infobot: "뜬금없이 TMI 투척",
        ghost: "읽씹 장인 (1이 안 사라짐)",
        bungae: "새벽 2시에 “나와”",
      },
    },
    q6: {
      template: "{이름} 화나면?",
      options: {
        rarely: "화낼 줄 모름 (그래서 더 무서움)",
        direct: "바로 말함 (팩폭 주의)",
        bottle: "웃으면서 다 기억해 둠",
        food: "떡볶이 사 주면 바로 풀림",
        explode: "그냥 폭발 💥",
      },
    },
    q7: {
      template: "{이름}한테 고민 말하면?",
      options: {
        listen: "끝까지 들어 줌 (기억은 못 함)",
        empathy: "나보다 더 울어 줌",
        solution: "해결책 3줄 요약해 줌",
        angry_together: "나보다 더 열받아 줌",
        laugh: "“ㅋㅋ 그게 고민임?”",
      },
    },
    q8: {
      template: "{이름}의 텐션 그래프는?",
      options: {
        always_max: "24시간 풀충전",
        close_only: "친한 애들 앞에서만 미친 텐션",
        rising: "밤 10시부터 살아남",
        flat: "늘 절전 모드",
        roller: "1분마다 바뀜",
      },
    },
    q9: {
      template: "{이름}의 최대 매력은?",
      options: {
        looks: "얼굴 (본인 피셜)",
        kind: "착함 (가끔)",
        lovely: "뭘 해도 귀여움 (킹받음)",
        funny: "타고난 웃김",
        cool: "멋있는 척 (근데 진짜 멋있음)",
      },
    },
    q10: {
      template: "{이름}의 숨겨진 반전은?",
      options: {
        kind: "알고 보면 츤데레",
        smart: "가끔 천재",
        funny: "혼자 있을 때 더 웃김",
        charisma: "화나면 카리스마 폭발",
        grit: "한번 꽂히면 끝을 봄",
      },
    },
    q11: {
      template: "좀비 사태가 터지면 {이름}{은/는}?",
      options: {
        leader: "혼자 리더 자처함",
        survivor: "바퀴벌레급 생존력",
        first_out: "1화 탈락",
        zombie_friend: "좀비랑 친구 먹음",
        napping: "좀비 와도 자고 있음",
      },
    },
    q12: {
      template: "{이름}{이/가} 유튜버가 된다면?",
      options: {
        fashion: "GRWM 옷 자랑",
        mukbang: "먹방 (먹다가 끝남)",
        workout: "운동 (3일 만에 폐지)",
        variety: "예능 (3일만에 100만 달성)",
        godsaeng: "갓생 브이로그 (알람 끄고 끝)",
      },
    },
    q13: {
      template: "너랑 하루 몸이 바뀌면 {이름}{은/는}?",
      options: {
        insider: "네 폰으로 단톡방 뒤집어 놓음",
        homebody: "네 몸으로 하루 종일 잠",
        homework: "네 숙제 해 줌 (다 틀림)",
        treat: "네 돈으로 마라탕 먹음",
        police: "거울 보고 비명 지름",
      },
    },
    q14: {
      template: "{이름}{이/가} 하루에 100번 하는 말은?",
      options: {
        hungry: "“배고파”",
        go_home: "“집 가고 싶다”",
        can_do: "“할 수 있다!” (못 함)",
        lol: "“ㅋㅋㅋㅋ” (안 웃김)",
        yare: "“야르”",
      },
    },
    q15: {
      template: "올해 {이름}{을/를} 한 단어로?",
      options: {
        survive: "근근이 생존",
        godsaeng: "갓생 코스프레",
        chaos: "대혼돈",
        romance: "낭만 과다",
        challenge: "무모한 도전",
      },
    },
    q16: {
      template: "올해 {이름} 뭐가 제일 변했어?",
      options: {
        brighter: "더 시끄러워짐",
        warmer: "철듦 (아주 조금)",
        stronger: "멘탈 강철 됨",
        mature: "갑자기 어른인 척함",
        cooler: "꾸미기 시작함",
      },
    },
    q17: {
      template: "올해 {이름}{은/는} 너한테 어떤 존재였어?",
      options: {
        role_model: "은근 롤모델",
        soulmate: "평생 못 떼는 껌딱지",
        comedian: "전속 개그맨",
        vitamin: "인간 비타민",
        pillar: "급할 때만 찾는 보험",
      },
    },
    q18: {
      template: "내년의 {이름}에게 바라는 건?",
      options: {
        challenge: "제발 뭐라도 도전해",
        godsaeng: "코스프레 말고 진짜 갓생",
        rest: "그냥 푹 자",
        love: "제발 연애 좀",
        enjoy: "하고 싶은 거 다 해 (사고는 치지 말고)",
      },
    },
    q19: { template: "올해 {이름}의 레전드 장면은?", placeholder: "예: 수학여행 버스에서 잠꼬대한 거" },
    q20: { template: "{이름}에게 한마디! 놀려도 됨, 욕은 안 됨", placeholder: "40자까지 쓸 수 있어요" },
  },
};
