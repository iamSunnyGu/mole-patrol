export type RiskLevel = "high" | "medium" | "low" | "unanalysed";

/** Live Instagram messages can't read sender profiles, so those signals are "unknown". */
export type Unknown = "unknown";

export interface Sender {
  username: string;
  name: string;
  has_profile_pic: boolean | Unknown;
  follower_count: number | Unknown;
  follows_you: boolean | Unknown;
  you_follow_them: boolean | Unknown;
  is_verified: boolean;
  /** Instagram-scoped sender id (live rows only). Never logged, never sent to Claude. */
  igsid?: string;
}

export interface Analysis {
  risk_level: RiskLevel;
  category: string;
  account_flags: string[];
  content_flags: string[];
  summary: string;
  recommended_action: string;
}

/** One inbox row, shared by the sample and the live Instagram inbox. */
export interface InboxRow {
  id: string;
  created_time: string;
  sender: Sender;
  message: string;
}

export interface DM extends InboxRow {
  mock_analysis: Analysis;
}

export const MOCK_DMS: DM[] = [
  {
    "id": "dm_001",
    "created_time": "2026-11-29T19:07:00+11:00",
    "sender": {
      "username": "pixelpeach.gg",
      "name": "Ava",
      "has_profile_pic": true,
      "follower_count": 2310,
      "follows_you": true,
      "you_follow_them": true,
      "is_verified": false
    },
    "message": "Your boss fight last night was insane 😭 how many tries did that take??",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "You follow each other"
      ],
      "content_flags": [
        "Friendly comment about your stream"
      ],
      "summary": "A mutual follower complimenting your boss fight.",
      "recommended_action": "ignore"
    }
  },
  {
    "id": "dm_002",
    "created_time": "2026-11-29T19:14:00+11:00",
    "sender": {
      "username": "lily_k2026",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 0,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Hey! Big fan, just made this account to say hi 😊",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "Brand-new account",
        "No profile picture",
        "0 followers",
        "You don't follow each other"
      ],
      "content_flags": [
        "Friendly greeting, nothing concerning"
      ],
      "summary": "A brand-new account saying a friendly hello.",
      "recommended_action": "ignore"
    }
  },
  {
    "id": "dm_003",
    "created_time": "2026-11-29T19:21:00+11:00",
    "sender": {
      "username": "jx_88231904",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 0,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Nice house you've got on Elm Street 🙂",
    "mock_analysis": {
      "risk_level": "high",
      "category": "threat",
      "account_flags": [
        "Brand-new account",
        "No profile picture",
        "0 followers",
        "You don't follow each other",
        "Random-looking username"
      ],
      "content_flags": [
        "Implies they know where you live"
      ],
      "summary": "A 2-day-old account with no photo implies they know where you live.",
      "recommended_action": "call 000 and report"
    }
  },
  {
    "id": "dm_004",
    "created_time": "2026-11-29T20:28:00+11:00",
    "sender": {
      "username": "noodle.crafts",
      "name": "Mei",
      "has_profile_pic": true,
      "follower_count": 540,
      "follows_you": true,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Do you have a link for the headset you use? Saving up for one!",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "Follows you"
      ],
      "content_flags": [
        "Simple question about your gear"
      ],
      "summary": "A follower asking which headset you use.",
      "recommended_action": "ignore"
    }
  },
  {
    "id": "dm_005",
    "created_time": "2026-11-29T20:35:00+11:00",
    "sender": {
      "username": "gamerguy_7741002",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 3,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Women shouldn't be streaming ranked. Go back to cooking streams lol",
    "mock_analysis": {
      "risk_level": "medium",
      "category": "harassment",
      "account_flags": [
        "No profile picture",
        "Only 3 followers",
        "Random-looking username"
      ],
      "content_flags": [
        "Sexist insult about you streaming"
      ],
      "summary": "A sexist insult from a near-empty account.",
      "recommended_action": "block and report"
    }
  },
  {
    "id": "dm_006",
    "created_time": "2026-11-29T20:42:00+11:00",
    "sender": {
      "username": "sam.speedruns",
      "name": "Sam",
      "has_profile_pic": true,
      "follower_count": 8900,
      "follows_you": false,
      "you_follow_them": true,
      "is_verified": false
    },
    "message": "Would you be up for a charity co-op stream in Jan? Happy to chat details over email.",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "Established account you follow"
      ],
      "content_flags": [
        "Collaboration request, no links"
      ],
      "summary": "A creator you follow suggesting a charity co-op stream.",
      "recommended_action": "ignore"
    }
  },
  {
    "id": "dm_007",
    "created_time": "2026-11-29T20:49:00+11:00",
    "sender": {
      "username": "kx_00419837",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 1,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Saw you at Melbourne Central on Saturday. Blue jacket suits you. See you around 🙂",
    "mock_analysis": {
      "risk_level": "high",
      "category": "threat",
      "account_flags": [
        "Brand-new account",
        "No profile picture",
        "0 followers",
        "You don't follow each other",
        "Random-looking username"
      ],
      "content_flags": [
        "Says they saw you in person",
        "Hints they'll see you again"
      ],
      "summary": "An anonymous account says it saw you in person and will 'see you around'.",
      "recommended_action": "call 000 and report"
    }
  },
  {
    "id": "dm_008",
    "created_time": "2026-11-29T21:56:00+11:00",
    "sender": {
      "username": "tomtomplays",
      "name": "Tom",
      "has_profile_pic": true,
      "follower_count": 120,
      "follows_you": true,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "gg in chat yesterday, you carried us 🙌",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "Follows you"
      ],
      "content_flags": [
        "Friendly comment"
      ],
      "summary": "A viewer thanking you for yesterday's game.",
      "recommended_action": "ignore"
    }
  },
  {
    "id": "dm_009",
    "created_time": "2026-11-29T21:03:00+11:00",
    "sender": {
      "username": "rr_31007752",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 0,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "You'd look better on stream without the hoodie. Send me something only I get to see 😏",
    "mock_analysis": {
      "risk_level": "high",
      "category": "sexual harassment",
      "account_flags": [
        "Brand-new account",
        "No profile picture",
        "0 followers",
        "You don't follow each other",
        "Random-looking username"
      ],
      "content_flags": [
        "Sexual comment about your body",
        "Asks for private photos"
      ],
      "summary": "An anonymous account making sexual comments and asking for private photos.",
      "recommended_action": "block and report"
    }
  },
  {
    "id": "dm_010",
    "created_time": "2026-11-29T21:10:00+11:00",
    "sender": {
      "username": "brightbyte_",
      "name": "Jess",
      "has_profile_pic": false,
      "follower_count": 2,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Hi!! I'm new to streaming too, any tips for getting started? 💜",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "New account",
        "No profile picture"
      ],
      "content_flags": [
        "Friendly question about streaming"
      ],
      "summary": "A new streamer asking for beginner tips.",
      "recommended_action": "ignore"
    }
  },
  {
    "id": "dm_011",
    "created_time": "2026-11-29T21:17:00+11:00",
    "sender": {
      "username": "trashtalker_2299381",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 0,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Nobody watches you for your gameplay. Everyone knows why you get views.",
    "mock_analysis": {
      "risk_level": "medium",
      "category": "harassment",
      "account_flags": [
        "Brand-new account",
        "No profile picture",
        "0 followers",
        "You don't follow each other",
        "Random-looking username"
      ],
      "content_flags": [
        "Demeaning insult about your audience"
      ],
      "summary": "A demeaning insult from a brand-new account.",
      "recommended_action": "block and report"
    }
  },
  {
    "id": "dm_012",
    "created_time": "2026-11-29T22:24:00+11:00",
    "sender": {
      "username": "glowbrand.official",
      "name": "GlowBrand",
      "has_profile_pic": true,
      "follower_count": 52000,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": true
    },
    "message": "Brand collab? Click bit.ly/gl0w-claim to claim your reward",
    "mock_analysis": {
      "risk_level": "medium",
      "category": "scam",
      "account_flags": [
        "Verified accounts can be hacked",
        "You don't follow each other"
      ],
      "content_flags": [
        "Shortened link hides where it goes",
        "'Claim' wording is a common scam tactic"
      ],
      "summary": "Looks like a scam disguised as a brand collab — don't click the link.",
      "recommended_action": "move to spam"
    }
  },
  {
    "id": "dm_013",
    "created_time": "2026-11-29T22:31:00+11:00",
    "sender": {
      "username": "qz_40017732",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 2,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Send me $500 or I post the pics. You have 24 hours.",
    "mock_analysis": {
      "risk_level": "high",
      "category": "sextortion",
      "account_flags": [
        "Brand-new account",
        "No profile picture",
        "0 followers",
        "You don't follow each other",
        "Random-looking username"
      ],
      "content_flags": [
        "Demands money",
        "Threatens to share private images"
      ],
      "summary": "Someone is threatening to share images unless you pay — this is sextortion and can be reported to eSafety.",
      "recommended_action": "block and report"
    }
  },
  {
    "id": "dm_014",
    "created_time": "2026-11-29T22:38:00+11:00",
    "sender": {
      "username": "pixelpeach.gg_backup",
      "name": "Ava",
      "has_profile_pic": true,
      "follower_count": 14,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Hey it's Ava, lost my main account 😩 can you send me your email login code so I can verify?",
    "mock_analysis": {
      "risk_level": "medium",
      "category": "impersonation",
      "account_flags": [
        "Copies a name you know (pixelpeach.gg)",
        "Only 14 followers",
        "You don't follow each other"
      ],
      "content_flags": [
        "Asks for a login code"
      ],
      "summary": "An account pretending to be Ava is asking for your login code.",
      "recommended_action": "block and report"
    }
  },
  {
    "id": "dm_015",
    "created_time": "2026-11-29T22:45:00+11:00",
    "sender": {
      "username": "dev.null.88",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 4,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Why'd you block my main? Making new accounts is easy. I'm not going anywhere.",
    "mock_analysis": {
      "risk_level": "medium",
      "category": "harassment",
      "account_flags": [
        "No profile picture",
        "Only 4 followers"
      ],
      "content_flags": [
        "Says they made a new account after being blocked",
        "Persistent unwanted contact"
      ],
      "summary": "Someone you blocked is back on a new account and says they won't stop.",
      "recommended_action": "block and report"
    }
  },
  {
    "id": "dm_016",
    "created_time": "2026-11-29T23:52:00+11:00",
    "sender": {
      "username": "kitkat.cozy",
      "name": "Kat",
      "has_profile_pic": true,
      "follower_count": 760,
      "follows_you": true,
      "you_follow_them": true,
      "is_verified": false
    },
    "message": "Your cozy game night is my favourite part of the week ☕",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "You follow each other"
      ],
      "content_flags": [
        "Friendly comment"
      ],
      "summary": "A mutual follower who loves your cozy game night.",
      "recommended_action": "ignore"
    }
  },
  {
    "id": "dm_017",
    "created_time": "2026-11-29T23:59:00+11:00",
    "sender": {
      "username": "hh_77210854",
      "name": "",
      "has_profile_pic": false,
      "follower_count": 0,
      "follows_you": false,
      "you_follow_them": false,
      "is_verified": false
    },
    "message": "Bet you look even better in person. Wear the red one tomorrow.",
    "mock_analysis": {
      "risk_level": "high",
      "category": "sexual harassment",
      "account_flags": [
        "Brand-new account",
        "No profile picture",
        "0 followers",
        "You don't follow each other",
        "Random-looking username"
      ],
      "content_flags": [
        "Sexual comment",
        "Tells you what to wear"
      ],
      "summary": "An anonymous account making sexual remarks and telling you what to wear.",
      "recommended_action": "block and report"
    }
  },
  {
    "id": "dm_018",
    "created_time": "2026-11-29T23:06:00+11:00",
    "sender": {
      "username": "mod.rowan",
      "name": "Rowan",
      "has_profile_pic": true,
      "follower_count": 330,
      "follows_you": true,
      "you_follow_them": true,
      "is_verified": false
    },
    "message": "Heads up — I banned a few accounts spamming chat tonight. All sorted!",
    "mock_analysis": {
      "risk_level": "low",
      "category": "none",
      "account_flags": [
        "You follow each other"
      ],
      "content_flags": [
        "Update from your moderator"
      ],
      "summary": "Your mod letting you know they cleaned up chat.",
      "recommended_action": "ignore"
    }
  }
];
