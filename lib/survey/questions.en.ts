/**
 * 영어 문항 문구. 미국 Z세대 친구끼리 놀리는 톤으로 새로 썼다 (한국어 직역 아님).
 * 각 선택지의 "결"(캐릭터 파츠·카드 점수)은 같은 id의 한국어 선택지와 맞췄다.
 * q15 + q17 은 카드 칭호로 이어 붙는다 (예: "Total Chaos Resident Comedian") → 괄호 없이 짧게.
 * 이름이 없을 때는 {이름} 자리에 "your friend" 가 들어가서, {이름}으로 문장을 시작하지 않는다.
 * 규칙은 questions.ts 의 "다른 언어" 주석을 본다.
 */
import type { QuestionLocale } from "./questions";

export const EN: QuestionLocale = {
  sections: {
    impression: "First impression vs. now",
    personality: "Personality",
    imagine: "What if",
    year: "This year & next",
    message: "Say it to them",
  },
  namePlaceholder: "your friend",
  questions: {
    q1: {
      template: "Be honest: your first impression of {이름}?",
      options: {
        chic: "Too cool to talk to me",
        gentle: "Looked like a total softie",
        smart: "Probably studies for fun",
        bright: "Loudest one in the room",
        quirky: "Kinda weird (I was right)",
      },
    },
    q2: {
      template: "How long did you think it'd take to click with {이름}?",
      options: {
        never: "Thought we'd never click",
        three_months: "Sized them up for 3 months",
        one_semester: "Awkward for a whole semester",
        one_week: "Figured a week, tops",
        instant: "Besties on day one",
      },
    },
    q3: {
      template: "If {이름} were an animal?",
      options: {
        dog: "Dog (follows anyone home)",
        cat: "Cat (ignores you on purpose)",
        rabbit: "Bunny (scared of everything)",
        bear: "Bear (hibernating rn)",
        trex: "T-rex (short arms & temper)",
      },
    },
    q4: {
      template: "Knowing {이름} now, they're actually...?",
      options: {
        quiet: "A total little gremlin",
        warm: "Secretly nice (sometimes)",
        funny: "Funnier than they know",
        clumsy: "Way clumsier than I thought",
        same: "Same as day one (no notes)",
      },
    },
    q5: {
      template: "In the group chat, {이름} is...?",
      options: {
        mood_maker: "Spams 40 texts in a row",
        reactor: "Only ever replies “LMAOOO”",
        infobot: "Random TMI out of nowhere",
        ghost: "Leaves everyone on read",
        bungae: "“u up? come out” at 2am",
      },
    },
    q6: {
      template: "When {이름} gets mad?",
      options: {
        rarely: "Never gets mad (scarier tbh)",
        direct: "Says it straight, no filter",
        bottle: "Smiles… and remembers it all",
        food: "Fixed instantly with tacos",
        explode: "Just explodes 💥",
      },
    },
    q7: {
      template: "You vent to {이름}. What happens?",
      options: {
        listen: "Hears it all, forgets it all",
        empathy: "Cries harder than me",
        solution: "Sends a 3-step action plan",
        angry_together: "Gets madder than me",
        laugh: "“lol that’s your problem?”",
      },
    },
    q8: {
      template: "What's {이름}'s energy graph like?",
      options: {
        always_max: "100% charged, 24/7",
        close_only: "Unhinged only with besties",
        rising: "Comes alive after 10pm",
        flat: "Permanent low-battery mode",
        roller: "Changes every 60 seconds",
      },
    },
    q9: {
      template: "What's {이름}'s biggest charm?",
      options: {
        looks: "The face (self-proclaimed)",
        kind: "Being nice (sometimes)",
        lovely: "Annoyingly cute, always",
        funny: "Naturally hilarious",
        cool: "Acts cool (and actually is)",
      },
    },
    q10: {
      template: "What's {이름}'s hidden plot twist?",
      options: {
        kind: "Acts mean, secretly soft",
        smart: "Lowkey a genius sometimes",
        funny: "Even funnier when alone",
        charisma: "Scary-charismatic when mad",
        grit: "Once hooked, goes all in",
      },
    },
    q11: {
      template: "Zombie apocalypse. What does {이름} do?",
      options: {
        leader: "Self-appointed leader",
        survivor: "Survives like a cockroach",
        first_out: "Dies in episode 1",
        zombie_friend: "Befriends the zombies",
        napping: "Sleeps right through it",
      },
    },
    q12: {
      template: "If {이름} started a YouTube channel?",
      options: {
        fashion: "GRWM + outfit hauls",
        mukbang: "Mukbang (forgets to talk)",
        workout: "Gym vlogs (quits on day 3)",
        variety: "Comedy (1M subs in 3 days)",
        godsaeng: "5am routine (hits snooze)",
      },
    },
    q13: {
      template: "If {이름} swapped bodies with you for a day?",
      options: {
        insider: "Wrecks your group chat",
        homebody: "Sleeps all day in your body",
        homework: "Does your homework (badly)",
        treat: "Buys boba on your card",
        police: "Screams at the mirror",
      },
    },
    q14: {
      template: "What does {이름} say 100 times a day?",
      options: {
        hungry: "“I’m hungry”",
        go_home: "“I wanna go home”",
        can_do: "“I got this!” (they don’t)",
        lol: "“LMAOOO” (straight face)",
        yare: "“LET’S GOOOO”",
      },
    },
    q15: {
      template: "Sum up {이름}'s year in a word?",
      options: {
        survive: "Barely Surviving",
        godsaeng: "Fake Productive",
        chaos: "Total Chaos",
        romance: "Hopeless Romantic",
        challenge: "Reckless",
      },
    },
    q16: {
      template: "What changed most about {이름} this year?",
      options: {
        brighter: "Got even louder",
        warmer: "Grew up (a tiny bit)",
        stronger: "Became mentally unbreakable",
        mature: "Suddenly acting all adult",
        cooler: "Entered their glow-up era",
      },
    },
    q17: {
      template: "What was {이름} to you this year?",
      options: {
        role_model: "Lowkey Role Model",
        soulmate: "Ride-or-Die",
        comedian: "Resident Comedian",
        vitamin: "Human Serotonin",
        pillar: "Emergency Contact",
      },
    },
    q18: {
      template: "What do you want for {이름} next year?",
      options: {
        challenge: "Please just try something",
        godsaeng: "Be productive for real",
        rest: "Just get some sleep",
        love: "Get a love life, please",
        enjoy: "Do it all (no arrests pls)",
      },
    },
    q19: {
      template: "Most legendary moment of {이름}'s year?",
      placeholder: "e.g. sleep-talking on the field trip bus",
    },
    q20: {
      template: "Say one thing to {이름}! Roasts OK, no insults",
      placeholder: "Up to 40 characters",
    },
  },
};
