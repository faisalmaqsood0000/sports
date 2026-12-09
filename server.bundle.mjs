// server.ts
import "dotenv/config";
import express from "express";
import fs3 from "fs";
import http from "http";
import path3 from "path";
import { fileURLToPath } from "url";

// server/blogEngine.ts
import fs from "fs";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

// src/data/initialBlogs.ts
var INITIAL_BLOG_POSTS = [
  {
    id: "blog-pl-4k-2026",
    slug: "watch-premier-league-2026-4k-60fps-streaming-guide",
    title: "How to Watch Every Premier League 2026 Fixture in 4K 60fps \u2014 Including 3:00 PM Kick-Offs",
    subtitle: "A complete UK supporter guide to crystal-clear Ultra HD football streams on Firestick, Smart TV, and mobile with zero matchday buffering.",
    category: "Premier League",
    excerpt: "From Old Trafford and Anfield to the Emirates, discover how British football fans stream every Premier League matchday in true 4K 60fps without paying \xA3100+ a month across multiple cable subscriptions.",
    metaDescription: "Watch every Premier League 2026 match in 4K 60fps including 3pm fixtures on Firestick, Samsung Smart TV, and mobile with British Sports IPTV.",
    targetKeyword: "Premier League 4K IPTV UK",
    secondaryKeywords: [
      "watch 3pm Premier League UK",
      "Sky Sports 4K streaming",
      "Firestick football IPTV",
      "anti-freeze sports streams"
    ],
    tags: ["Premier League", "4K 60fps", "Sky Sports", "TNT Sports", "Firestick"],
    author: "British Sports Editorial Desk",
    publishedAt: "2026-12-06T10:00:00.000Z",
    readingTimeMinutes: 6,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Free_kick_to_Peterborough_at_Old_Trafford_football_stadium_-_geograph.org.uk_-_2433402.jpg/1280px-Free_kick_to_Peterborough_at_Old_Trafford_football_stadium_-_geograph.org.uk_-_2433402.jpg",
    imageAlt: "Live football match action at Old Trafford stadium in Manchester",
    imageCredit: "Richard Humphrey \xB7 Wikimedia Commons (CC BY-SA 2.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Free_kick_to_Peterborough_at_Old_Trafford_football_stadium_-_geograph.org.uk_-_2433402.jpg",
    sections: [
      {
        heading: "Why Traditional UK Football Subscriptions Cost Over \xA31,200 Per Year",
        paragraphs: [
          "Following your Premier League club legally across a full 38-match campaign in the United Kingdom now requires juggling multiple broadcast packages. Between Sky Sports, TNT Sports, and Amazon Prime matchweeks, households routinely pay \xA385 to \xA3120 every month\u2014and still miss Saturday 3:00 PM fixtures.",
          "Modern 4K sports IPTV consolidates UK broadcast channels alongside international English-commentary feeds such as NBC Peacock, Optus Sport, and Astro SuperSport into a single high-bitrate directory."
        ],
        bullets: [
          "Every Premier League fixture covered, including Saturday 3:00 PM kick-offs",
          "Dedicated 50fps and 60fps sports channels built for fast-moving football action",
          "Full 7-day EPG TV Guide so you can see kick-off times and pre-match build-up instantly"
        ]
      },
      {
        heading: "Best Hardware & Player Apps for Smooth 60fps Matchday Playback",
        paragraphs: [
          "Not all streaming setups handle high-bitrate 4K HEVC sports streams equally. For the sharpest picture and lowest stream delay, pair an Amazon Fire TV Stick 4K Max, Nvidia Shield, or modern Samsung/LG Smart TV with TiviMate or IPTV Smarters Pro.",
          "Always connect via 5GHz Wi-Fi or an inexpensive Ethernet adapter during major derbies like Manchester United vs Liverpool or Arsenal vs Tottenham to eliminate local Wi-Fi interference."
        ],
        bullets: [
          "TiviMate IPTV Player: Best on Firestick & Android TV with split-screen Multi-View for simultaneous kick-offs",
          "IBO Player Pro: Fastest channel zapping on Samsung Tizen and LG webOS Smart TVs",
          "Hardware Decoding enabled in player settings prevents frame drops during rapid camera pans"
        ]
      },
      {
        heading: "Preventing Saturday Afternoon ISP Throttling",
        paragraphs: [
          "During peak Premier League weekends between 2:45 PM and 5:00 PM GMT, certain UK broadband providers dynamically shape video streaming traffic. While British Sports IPTV routes through dedicated anti-freeze UK and European edge nodes, keeping a lightweight VPN ready guarantees consistent speeds on every ISP."
        ]
      }
    ],
    keyTakeaways: [
      "True 50/60fps feeds are essential for smooth ball motion in Premier League football.",
      "Combining UK Sky/TNT channels with international English feeds ensures 100% fixture coverage.",
      "Using 5GHz Wi-Fi or Ethernet plus Xtream Codes login cuts channel-switching delay under 1 second.",
      "Always test a 6-hour free pass on your own TV before choosing a 6M, 12M, or Lifetime plan."
    ],
    faqs: [
      {
        question: "Can I watch two Premier League games at the same time?",
        answer: "Yes. With TiviMate Multi-View on Firestick or Android TV and multi-connection plans, you can watch up to four live matches side-by-side on one screen."
      },
      {
        question: "What internet speed do I need for 4K Premier League streams?",
        answer: "We recommend at least 25 Mbps stable download speed for smooth 4K UHD playback, and 15 Mbps for Full HD 1080p 60fps feeds."
      }
    ],
    isAutoGenerated: false,
    sourceType: "editorial"
  },
  {
    id: "blog-f1-silverstone-2026",
    slug: "formula-1-british-grand-prix-silverstone-4k-streaming-guide",
    title: "British Grand Prix at Silverstone 2026: Complete 4K Broadcast & Onboard Camera Guide",
    subtitle: "Experience every qualifying lap, pit strategy call, and high-speed sweep through Maggotts and Becketts in Ultra HD HDR.",
    category: "Formula 1",
    excerpt: "Silverstone delivers some of the fastest corners in motorsport. Learn how UK Formula 1 fans watch Practice, Qualifying, Sprint, and Race Day live in 4K with Sky Sports F1 and F1 TV Pit Lane feeds.",
    metaDescription: "Stream the 2026 Formula 1 British Grand Prix at Silverstone in 4K UHD with Sky Sports F1, onboard driver cams, and zero buffering.",
    targetKeyword: "Watch Formula 1 4K UK",
    secondaryKeywords: [
      "Silverstone British Grand Prix live stream",
      "Sky Sports F1 4K IPTV",
      "F1 onboard cameras live",
      "motorsport IPTV UK"
    ],
    tags: ["Formula 1", "Silverstone", "Sky Sports F1", "4K HDR", "Motorsport"],
    author: "British Sports Editorial Desk",
    publishedAt: "2026-12-05T14:30:00.000Z",
    readingTimeMinutes: 5,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Lewis_Hamilton_2013_Britain_Race.jpg/1280px-Lewis_Hamilton_2013_Britain_Race.jpg",
    imageAlt: "Lewis Hamilton racing at Silverstone during the British Grand Prix",
    imageCredit: "Tim Carey \xB7 Wikimedia Commons (CC BY 2.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Lewis_Hamilton_2013_Britain_Race.jpg",
    sections: [
      {
        heading: "Full Weekend Coverage: FP1 to Chequered Flag",
        paragraphs: [
          "The British Grand Prix at Silverstone is a four-day festival of motorsport that demands uninterrupted high-frame-rate coverage. From Friday Free Practice telemetry breakdowns to Saturday Qualifying drama and Sunday Lights Out, every tenth of a second matters.",
          "With dedicated Sky Sports F1 UHD feeds plus international motorsport backup channels, fans get Martin Brundle grid walks, live timing towers, and post-race paddock interviews without missing a lap."
        ],
        bullets: [
          "Sky Sports F1 UHD (4K) primary broadcast with 5.1 surround sound",
          "Dedicated Pit Lane & Driver Tracker supplementary channels on race weekends",
          "Full replay & catch-up support for early morning Asia-Pacific Grand Prix races"
        ]
      },
      {
        heading: "Why 60fps Frame Rates Transform Formula 1 Viewing",
        paragraphs: [
          "At 200 mph through Copse Corner, standard 25fps compressed streams blur trackside kerbs and car liveries. True 50fps/60fps high-bitrate streams preserve razor-sharp motion clarity, letting you read tyre compounds and front-wing flexing in real time."
        ]
      }
    ],
    keyTakeaways: [
      "Sky Sports F1 4K UHD delivers the sharpest Silverstone weekend coverage for UK fans.",
      "Catch-up VOD lets you watch Australian, Japanese, and Las Vegas races on your own schedule.",
      "Dual-screen setups allow keeping live timing or driver onboard cameras alongside the main feed."
    ],
    faqs: [
      {
        question: "Are F2, F3, and Porsche Supercup support races included?",
        answer: "Yes, Sky Sports F1 broadcasts all official Formula 2 and Formula 3 sprint and feature races live across Grand Prix weekends."
      },
      {
        question: "Does the service work while travelling outside the UK?",
        answer: "Yes. British Sports IPTV works globally on phones, tablets, laptops, and travel Firesticks with no UK geo-locks."
      }
    ],
    isAutoGenerated: false,
    sourceType: "editorial"
  },
  {
    id: "blog-ucl-nights-2026",
    slug: "uefa-champions-league-knockout-nights-4k-uk-guide",
    title: "Champions League Knockout Nights in Ultra HD: Watch Every European Tie Live",
    subtitle: "How British supporters follow Arsenal, Liverpool, Man City, Aston Villa & Europe\u2019s elite across Tuesday and Wednesday 8:00 PM fixtures.",
    category: "Champions League",
    excerpt: "With the expanded UEFA Champions League format delivering heavyweight clashes every matchweek, discover how to stream every English and European tie simultaneously in crisp 4K UHD.",
    metaDescription: "Stream UEFA Champions League 2026 matches live in 4K UHD across TNT Sports and European feeds with zero buffering.",
    targetKeyword: "Champions League IPTV 4K UK",
    secondaryKeywords: [
      "TNT Sports 4K streaming",
      "watch UEFA Champions League UK",
      "European football live streams"
    ],
    tags: ["Champions League", "TNT Sports", "UEFA", "Football", "4K UHD"],
    author: "British Sports Editorial Desk",
    publishedAt: "2026-12-04T18:15:00.000Z",
    readingTimeMinutes: 5,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/2019-05-17_Fu%C3%9Fball%2C_Frauen%2C_UEFA_Women%27s_Champions_League%2C_Olympique_Lyonnais_-_FC_Barcelona_StP_0912_LR10_by_Stepro.jpg/1280px-2019-05-17_Fu%C3%9Fball%2C_Frauen%2C_UEFA_Women%27s_Champions_League%2C_Olympique_Lyonnais_-_FC_Barcelona_StP_0912_LR10_by_Stepro.jpg",
    imageAlt: "Floodlit UEFA Champions League match action inside a packed stadium",
    imageCredit: "Steffen Pr\xF6\xDFdorf \xB7 Wikimedia Commons (CC BY-SA 4.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:2019-05-17_Fu%C3%9Fball,_Frauen,_UEFA_Women%27s_Champions_League,_Olympique_Lyonnais_-_FC_Barcelona_StP_0912_LR10_by_Stepro.jpg",
    sections: [
      {
        heading: "Every Kick-Off Under the Floodlights \u2014 All on One EPG",
        paragraphs: [
          "The revamped UEFA Champions League brings more simultaneous Tuesday and Wednesday blockbusters than ever before. Instead of switching between separate apps and paid add-ons, an organized IPTV sports bouquet puts TNT Sports 1\u20134, TNT Sports Ultimate 4K, and European Golazo/Goals Show feeds right next to each other."
        ],
        bullets: [
          "TNT Sports Ultimate 4K HDR for headline British club fixtures",
          "Simultaneous individual match feeds for every 5:45 PM and 8:00 PM kick-off",
          "Europa League and Europa Conference League Thursday nights included"
        ]
      },
      {
        heading: "Zero-Lag Tips for High-Traffic European Nights",
        paragraphs: [
          "Quarter-final and semi-final nights generate peak European internet traffic. Setting your IPTV app buffer size to Small/Normal and selecting primary UK HEVC streams gives you near-satellite latency so neighbours never spoil a late winner before you see it."
        ]
      }
    ],
    keyTakeaways: [
      "TNT Sports Ultimate 4K and all Red Button match feeds are included without add-on fees.",
      "Multi-view lets you track simultaneous final-matchday group permutations live.",
      "Low-latency UK servers keep you in sync with live commentary and match threads."
    ],
    faqs: [
      {
        question: "Are Champions League and Europa League both included?",
        answer: "Yes, all UEFA club competitions including Champions League, Europa League, and Conference League are included in every plan."
      }
    ],
    isAutoGenerated: false,
    sourceType: "editorial"
  },
  {
    id: "blog-uk-boxing-ufc-ppv-2026",
    slug: "british-boxing-ufc-ppv-fight-nights-live-4k-guide",
    title: "British Heavyweight Boxing & UFC Fight Nights 2026: Stream Every PPV Card Live",
    subtitle: "From Wembley Stadium title bouts to Las Vegas UFC main events \u2014 watch every undercard, ring walk, and championship round in 4K.",
    category: "Boxing & UFC",
    excerpt: "Tired of paying \xA324.99 every single Saturday for boxing and MMA pay-per-views? Here is how fight fans across Britain watch Sky Sports Box Office, DAZN PPV, TNT Sports Box Office, and UFC Main Cards in one place.",
    metaDescription: "Watch UK Boxing PPV, Sky Sports Box Office, DAZN Boxing, and UFC Fight Nights live in 4K Ultra HD without extra pay-per-view fees.",
    targetKeyword: "UK Boxing PPV IPTV",
    secondaryKeywords: [
      "watch UFC live UK 4K",
      "Sky Sports Box Office stream",
      "DAZN PPV boxing UK",
      "MMA fight night IPTV"
    ],
    tags: ["Boxing", "UFC", "PPV", "Sky Box Office", "DAZN"],
    author: "British Sports Editorial Desk",
    publishedAt: "2026-12-03T16:45:00.000Z",
    readingTimeMinutes: 5,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/KSI_vs_Fury_during_their_boxing_match.jpg/1280px-KSI_vs_Fury_during_their_boxing_match.jpg",
    imageAlt: "Live British arena boxing fight night under bright ring spotlights",
    imageCredit: "GhaziTwaissi \xB7 Wikimedia Commons (CC BY-SA 4.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:KSI_vs_Fury_during_their_boxing_match.jpg",
    sections: [
      {
        heading: "All Major Fight Promotions Under One Subscription",
        paragraphs: [
          "British boxing has never been bigger, with Riyadh Season mega-cards, Matchroom London fight nights, Queensberry heavyweight clashes, and UFC numbered events packed across the calendar. Purchasing every PPV separately easily adds \xA3300+ per year on top of regular subscriptions.",
          "Our dedicated PPV & Live Events category automatically refreshes before every Saturday fight card with multiple redundant 4K and FHD backup feeds so the screen never freezes during the championship rounds."
        ],
        bullets: [
          "Sky Sports Box Office & TNT Sports Box Office live event channels",
          "DAZN Boxing & global PPV feeds with English ring-side commentary",
          "UFC Early Prelims, Prelims, and Main Card live in 60fps"
        ]
      }
    ],
    keyTakeaways: [
      "Zero extra PPV charges \u2014 major boxing and UFC main events are included in every plan.",
      "Dedicated PPV Events category updates hours before ring walks with backup feeds.",
      "Works seamlessly on living room Smart TVs, Firesticks, and mobile phones."
    ],
    faqs: [
      {
        question: "Where do I find PPV boxing events inside my IPTV app?",
        answer: 'Simply open the "UK | PPV & Live Events" or "Sports Events" category in IPTV Smarters or TiviMate; active fight cards appear automatically on event day.'
      }
    ],
    isAutoGenerated: false,
    sourceType: "editorial"
  },
  {
    id: "blog-six-nations-rugby-twickenham",
    slug: "six-nations-rugby-twickenham-uk-live-streaming-guide",
    title: "Six Nations Rugby at Twickenham: Full Broadcast Guide & 4K Smart TV Setup",
    subtitle: "Follow England, Ireland, Scotland, Wales, France & Italy across every Calcutta Cup and Super Saturday thriller.",
    category: "Rugby",
    excerpt: "Nothing matches the roar of 82,000 fans at Twickenham Stadium. Explore how to watch every Six Nations, Premiership Rugby, and Champions Cup clash in Ultra HD with crisp stadium audio.",
    metaDescription: "Watch Six Nations Rugby, Premiership Rugby, and European Champions Cup live in 4K UHD on Smart TV and Firestick.",
    targetKeyword: "Six Nations Rugby 4K stream UK",
    secondaryKeywords: [
      "watch Premiership Rugby IPTV",
      "Twickenham rugby live channels",
      "UK rugby streaming guide"
    ],
    tags: ["Six Nations", "Rugby", "Twickenham", "Premiership Rugby", "4K TV"],
    author: "British Sports Editorial Desk",
    publishedAt: "2026-12-02T12:00:00.000Z",
    readingTimeMinutes: 4,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Twickehnam_Pitch.jpg/1280px-Twickehnam_Pitch.jpg",
    imageAlt: "Twickenham Stadium rugby pitch in London ready for matchday",
    imageCredit: "Pete Baugh \xB7 Wikimedia Commons (CC BY 2.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Twickehnam_Pitch.jpg",
    sections: [
      {
        heading: "From Six Nations to Gallagher Premiership & URC",
        paragraphs: [
          "While Six Nations fixtures air across terrestrial UK channels, full domestic and southern-hemisphere rugby\u2014including Gallagher Premiership Rugby, Investec Champions Cup, United Rugby Championship, and The Rugby Championship\u2014is spread across TNT Sports, Premier Sports, and Sky Sports.",
          "Bringing all UK, Irish, French, and New Zealand sports channels into one clean EPG lets rugby supporters jump straight from a Twickenham international to Super Rugby Pacific without missing a kick."
        ]
      }
    ],
    keyTakeaways: [
      "Covers Six Nations, Premiership Rugby, Champions Cup, URC, and Southern Hemisphere tests.",
      "Includes UK BBC, ITV, TNT Sports, Premier Sports, and international rugby feeds.",
      "High-definition 50fps streams keep every scrum, lineout, and try replay razor sharp."
    ],
    faqs: [
      {
        question: "Can I watch Super Rugby and Autumn Internationals too?",
        answer: "Yes, Sky Sports Action, TNT Sports, and international NZ/AU sports networks are all included."
      }
    ],
    isAutoGenerated: false,
    sourceType: "editorial"
  },
  {
    id: "blog-cricket-lords-wimbledon-summer",
    slug: "england-test-cricket-lords-and-wimbledon-4k-streaming-guide",
    title: "Summer of British Sport: Streaming England Test Cricket at Lord\u2019s & Wimbledon in 4K HDR",
    subtitle: "Ball-by-ball Test cricket, The Hundred, IPL, and Centre Court tennis \u2014 all in crystal-clear Ultra HD on every screen.",
    category: "Cricket & Tennis",
    excerpt: "British summers are defined by five-day Test matches at Lord\u2019s and fortnight-long Wimbledon drama. Learn how to watch every over and every set in 4K with Sky Sports Cricket and global sports feeds.",
    metaDescription: "Watch England Test Cricket at Lords, Sky Sports Cricket, IPL, and Wimbledon tennis live in 4K Ultra HD across all devices.",
    targetKeyword: "Sky Sports Cricket 4K IPTV",
    secondaryKeywords: [
      "watch England Test Cricket live",
      "Wimbledon 4K HDR streaming",
      "cricket IPTV UK Pakistan India"
    ],
    tags: ["Cricket", "Lords", "Sky Sports Cricket", "Wimbledon", "Tennis"],
    author: "British Sports Editorial Desk",
    publishedAt: "2026-12-01T09:30:00.000Z",
    readingTimeMinutes: 5,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Lords_Test_Match%2C_England_v_NZ_Score_Board.jpg/1280px-Lords_Test_Match%2C_England_v_NZ_Score_Board.jpg",
    imageAlt: "England Test Match cricket at Lords Cricket Ground in London",
    imageCredit: "Francium12 \xB7 Wikimedia Commons (CC BY-SA 3.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Lords_Test_Match,_England_v_NZ_Score_Board.jpg",
    sections: [
      {
        heading: "Every Format of Cricket: Tests, ODIs, T20 World Cups & Franchise Leagues",
        paragraphs: [
          "Whether you follow England\u2019s Bazball Test summers at Lord\u2019s, Edgbaston, and The Oval or global franchise tournaments like the IPL, PSL, BBL, and The Hundred, having Sky Sports Cricket alongside PTV Sports, Ten Sports, Willow Cricket, and Star Sports in one playlist means you never miss a single delivery."
        ],
        bullets: [
          "Sky Sports Cricket UHD & Main Event for all England home Tests and Ashes series",
          "Global cricket bouquet including Willow HD, Star Sports, PTV Sports, and SuperSport Cricket",
          "Wimbledon BBC UHD plus Eurosport & Sky Sports Tennis for Grand Slams and ATP/WTA Tours"
        ]
      }
    ],
    keyTakeaways: [
      "Complete UK and international cricket coverage from Test matches to T20 franchise leagues.",
      "All four tennis Grand Slams covered across BBC, Eurosport, and Sky Sports Tennis.",
      "Mobile-friendly streaming lets you follow Test sessions from work or while travelling."
    ],
    faqs: [
      {
        question: "Are Pakistani and Indian cricket channels included alongside UK Sky Sports Cricket?",
        answer: "Yes! Our global catalog includes UK Sky Sports Cricket plus Pakistan, India, Australia, and South Africa sports channels."
      }
    ],
    isAutoGenerated: false,
    sourceType: "editorial"
  }
];

// server/blogEngine.ts
var DATA_DIR = path.resolve(process.cwd(), "data");
var STORE_PATH = path.join(DATA_DIR, "auto-blog-store.json");
var DEFAULT_FALLBACK_IMAGES = {
  "Premier League": {
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg/1280px-Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg",
    imageCredit: "Peter Barr \xB7 Wikimedia Commons (CC BY-SA 2.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg",
    imageAlt: "Anfield stadium pitch in Liverpool during matchday"
  },
  "Formula 1": {
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Lewis_Hamilton_2013_Britain_Race.jpg/1280px-Lewis_Hamilton_2013_Britain_Race.jpg",
    imageCredit: "Tim Carey \xB7 Wikimedia Commons (CC BY 2.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Lewis_Hamilton_2013_Britain_Race.jpg",
    imageAlt: "Formula 1 racing at Silverstone British Grand Prix"
  },
  "Champions League": {
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/d/dc/Fans_at_Wembley_-_England_versus_Ghana.jpg",
    imageCredit: "philosophyfootball \xB7 Wikimedia Commons (CC BY 2.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Fans_at_Wembley_-_England_versus_Ghana.jpg",
    imageAlt: "Packed football crowd at Wembley Stadium in London"
  },
  "Boxing & UFC": {
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/KSI_vs_Fury_during_their_boxing_match.jpg/1280px-KSI_vs_Fury_during_their_boxing_match.jpg",
    imageCredit: "GhaziTwaissi \xB7 Wikimedia Commons (CC BY-SA 4.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:KSI_vs_Fury_during_their_boxing_match.jpg",
    imageAlt: "Live boxing fight night inside a British arena"
  },
  Rugby: {
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Twickehnam_Pitch.jpg/1280px-Twickehnam_Pitch.jpg",
    imageCredit: "Pete Baugh \xB7 Wikimedia Commons (CC BY 2.0)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Twickehnam_Pitch.jpg",
    imageAlt: "Twickenham Stadium rugby pitch in London"
  },
  "Cricket & Tennis": {
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Centre_Court_Scoreboard.JPG/1280px-Centre_Court_Scoreboard.JPG",
    imageCredit: "Clavecin \xB7 Wikimedia Commons (Public domain)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Centre_Court_Scoreboard.JPG",
    imageAlt: "Wimbledon Centre Court grass tennis stadium in London"
  }
};
var AUTO_PILOT_SEED_TOPICS = [
  {
    title: "FA Cup & Carabao Cup Wembley Finals 2026: Complete UK 4K Live Streaming Guide",
    targetKeyword: "FA Cup Wembley live stream 4K UK",
    secondaryKeywords: ["Carabao Cup IPTV UK", "Wembley football 4K", "watch English cup finals"],
    category: "Premier League",
    imageSearchQuery: "Wembley Stadium football match London crowd"
  },
  {
    title: "Wimbledon Championships 2026: Watch Every Centre Court Match Live in 4K HDR",
    targetKeyword: "Wimbledon 2026 4K live stream UK",
    secondaryKeywords: ["Centre Court tennis UHD", "BBC iPlayer 4K Wimbledon", "tennis IPTV UK"],
    category: "Cricket & Tennis",
    imageSearchQuery: "Wimbledon Centre Court grass tennis match"
  },
  {
    title: "Anfield & Emirates Stadium Derby Nights: How to Get Zero-Buffering 60fps Football",
    targetKeyword: "Zero buffering Premier League IPTV UK",
    secondaryKeywords: ["TiviMate 60fps football settings", "Liverpool Arsenal 4K stream", "UK sports IPTV"],
    category: "Premier League",
    imageSearchQuery: "Anfield stadium Liverpool football pitch"
  },
  {
    title: "Premier League Multi-View on Firestick 4K Max: Watch 4 Live Matches Simultaneously",
    targetKeyword: "Firestick 4K IPTV multiview Premier League",
    secondaryKeywords: ["TiviMate multiview setup", "watch 4 football matches", "Best IPTV Firestick UK"],
    category: "IPTV Guides",
    imageSearchQuery: "football stadium match England Premier League"
  },
  {
    title: "The Ashes & England Test Cricket Abroad: Never Miss a Session on Sky Sports Cricket",
    targetKeyword: "Watch England Test Cricket live 4K",
    secondaryKeywords: ["Sky Sports Cricket IPTV", "Ashes live stream UK", "cricket IPTV channels"],
    category: "Cricket & Tennis",
    imageSearchQuery: "England cricket test match stadium pitch"
  },
  {
    title: "Formula 1 Night Races & Sprint Weekends: Best 4K IPTV Settings for Motorsport Fans",
    targetKeyword: "Formula 1 4K HDR streaming IPTV UK",
    secondaryKeywords: ["Sky Sports F1 live stream", "F1 sprint race UK", "motorsport 60fps IPTV"],
    category: "Formula 1",
    imageSearchQuery: "Formula One racing car track Grand Prix"
  }
];
var schedulerTimer = null;
var isAutoJobRunning = false;
var cachedGeminiClient = null;
var cachedGeminiKey = null;
function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in your Hostinger environment variables (or AI Studio Secrets) to enable AI Auto-Blogging and Keyword Topic Extraction."
    );
  }
  if (cachedGeminiClient && cachedGeminiKey === apiKey) {
    return cachedGeminiClient;
  }
  cachedGeminiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
  cachedGeminiKey = apiKey;
  return cachedGeminiClient;
}
function slugify(input) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 82);
}
function stripHtml(value) {
  return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}
function ensureStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.posts) && parsed.posts.length > 0) {
        return {
          posts: parsed.posts,
          keywordQueue: Array.isArray(parsed.keywordQueue) ? parsed.keywordQueue : [],
          uploadedBatches: Array.isArray(parsed.uploadedBatches) ? parsed.uploadedBatches : [],
          scheduler: parsed.scheduler || {
            enabled: true,
            intervalMinutes: 60,
            lastRunAt: null,
            nextRunAt: new Date(Date.now() + 60 * 60 * 1e3).toISOString(),
            totalAutoPublished: 0
          }
        };
      }
    }
  } catch (err) {
    console.error("Failed to read blog store, re-seeding:", err);
  }
  const initial = {
    posts: [...INITIAL_BLOG_POSTS],
    keywordQueue: [],
    uploadedBatches: [],
    scheduler: {
      enabled: true,
      intervalMinutes: 60,
      lastRunAt: null,
      nextRunAt: new Date(Date.now() + 60 * 60 * 1e3).toISOString(),
      totalAutoPublished: 0
    }
  };
  saveStore(initial);
  return initial;
}
function saveStore(store) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to persist blog store:", err);
  }
}
function getBlogDashboard() {
  const store = ensureStore();
  return {
    posts: store.posts,
    keywordQueue: store.keywordQueue,
    uploadedBatches: store.uploadedBatches,
    scheduler: store.scheduler
  };
}
function getBlogBySlug(slug) {
  const store = ensureStore();
  return store.posts.find((p) => p.slug === slug) || null;
}
function deleteBlogById(id) {
  const store = ensureStore();
  const prevLen = store.posts.length;
  store.posts = store.posts.filter((p) => p.id !== id);
  if (store.posts.length !== prevLen) {
    saveStore(store);
    return true;
  }
  return false;
}
function deleteQueuedTopic(topicId) {
  const store = ensureStore();
  const prevLen = store.keywordQueue.length;
  store.keywordQueue = store.keywordQueue.filter((t) => t.id !== topicId);
  if (store.keywordQueue.length !== prevLen) {
    saveStore(store);
    return true;
  }
  return false;
}
function parseKeywordsFromFile(filename, rawContent) {
  const trimmed = (rawContent || "").trim();
  if (!trimmed) return [];
  const ext = path.extname(filename || "").toLowerCase();
  const rawTerms = [];
  if (ext === ".json" || trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.keywords) ? parsed.keywords : Array.isArray(parsed.topics) ? parsed.topics : [];
      for (const item of list) {
        if (typeof item === "string") {
          rawTerms.push(item);
        } else if (item && typeof item === "object") {
          const val = item.keyword || item.term || item.query || item.topic || item.title;
          if (typeof val === "string") rawTerms.push(val);
        }
      }
    } catch {
    }
  }
  if (rawTerms.length === 0) {
    const lines = trimmed.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      if (ext === ".csv" || line.includes(",") && lines.length > 2) {
        const match = line.match(/^"([^"]+)"|^([^,;\t]+)/);
        const cell = (match?.[1] || match?.[2] || "").trim();
        if (i === 0 && /^(keyword|keywords|search.?term|query|topic|title|phrase)$/i.test(cell)) {
          continue;
        }
        if (cell) rawTerms.push(cell);
      } else {
        const parts = line.includes(";") ? line.split(";") : line.split(",").length > 3 ? line.split(",") : [line];
        for (const p of parts) {
          const clean = p.replace(/^[-*•\d.)\s]+/, "").trim();
          if (clean) rawTerms.push(clean);
        }
      }
    }
  }
  const seen = /* @__PURE__ */ new Set();
  const deduped = [];
  for (const term of rawTerms) {
    const normalized = term.replace(/\s+/g, " ").trim();
    const key = normalized.toLowerCase();
    if (normalized.length >= 2 && normalized.length <= 120 && !seen.has(key)) {
      seen.add(key);
      deduped.push(normalized);
      if (deduped.length >= 400) break;
    }
  }
  return deduped;
}
async function fetchAuthenticInternetImage(primaryQuery, category, excludeUrls = /* @__PURE__ */ new Set()) {
  const categoryQueries = {
    "Premier League": [
      "Premier League stadium football match England",
      "Wembley Stadium football match pitch",
      "Anfield Old Trafford football match"
    ],
    "Formula 1": [
      "Formula One Grand Prix race car circuit",
      "Silverstone Formula 1 British Grand Prix"
    ],
    "Champions League": [
      "UEFA Champions League football stadium night",
      "European football stadium match floodlights"
    ],
    "Boxing & UFC": [
      "boxing match ring arena fight night",
      "mixed martial arts MMA octagon fight"
    ],
    Rugby: [
      "Twickenham Stadium rugby union match",
      "Six Nations rugby match stadium"
    ],
    "Cricket & Tennis": [
      "England cricket test match Lords stadium",
      "Wimbledon tennis court grass match"
    ],
    "IPTV Guides": [
      "football stadium match night crowd England",
      "Wembley Stadium matchday England"
    ]
  };
  const candidates = [
    primaryQuery,
    ...categoryQueries[category] || ["British sports stadium match England"]
  ].filter(Boolean);
  for (const query of candidates) {
    try {
      const apiUrl = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=18&gsrsearch=" + encodeURIComponent(query) + "&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1280&format=json&origin=*";
      const response = await fetch(apiUrl, {
        headers: {
          "User-Agent": "BritishSportsIPTVBlogBot/1.0 (https://britishsportsiptv.com)"
        },
        signal: AbortSignal.timeout(8e3)
      });
      if (!response.ok) continue;
      const data = await response.json();
      const pages = Object.values(data.query?.pages || {});
      for (const page of pages) {
        const info = page.imageinfo?.[0];
        if (!info) continue;
        const mime = (info.mime || "").toLowerCase();
        if (!["image/jpeg", "image/jpg", "image/webp"].includes(mime)) continue;
        if (!info.width || !info.height || info.width < 900) continue;
        const ratio = info.width / info.height;
        if (ratio < 1.2 || ratio > 2.35) continue;
        const lowerTitle = (page.title || "").toLowerCase();
        if (/logo|icon|map|diagram|flag|coat|svg|seal|emblem|19\d\d|18\d\d|painting|drawing|poster|ticket|statue|portrait|headshot|signature|autograph/.test(
          lowerTitle
        )) {
          continue;
        }
        const rawUrl = (info.thumburl || info.url || "").split("?")[0];
        if (!rawUrl) continue;
        const normalizedUrl = rawUrl.replace(
          "https://thumb.wikimedia.org/",
          "https://upload.wikimedia.org/"
        );
        if (excludeUrls.has(normalizedUrl)) continue;
        const artist = stripHtml(info.extmetadata?.Artist?.value || "Wikimedia Commons").slice(
          0,
          70
        );
        const license = stripHtml(
          info.extmetadata?.LicenseShortName?.value || "Creative Commons"
        ).slice(0, 30);
        const desc = stripHtml(
          info.extmetadata?.ImageDescription?.value || (page.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "").replace(/_/g, " ")
        ).slice(0, 140);
        return {
          imageUrl: normalizedUrl,
          imageAlt: desc || primaryQuery,
          imageCredit: `${artist} \xB7 Wikimedia Commons (${license})`,
          imageSourceUrl: info.descriptionurl || "https://commons.wikimedia.org"
        };
      }
    } catch {
    }
  }
  return DEFAULT_FALLBACK_IMAGES[category] || DEFAULT_FALLBACK_IMAGES["Premier League"];
}
async function analyzeUploadedKeywords(filename, rawContent, maxTopics = 8) {
  const keywords = parseKeywordsFromFile(filename, rawContent);
  if (keywords.length === 0) {
    throw new Error("No valid keywords were found in the uploaded file. Please upload a .txt, .csv, or .json file with one keyword per line.");
  }
  const targetTopicCount = Math.min(Math.max(1, maxTopics), Math.min(12, Math.max(3, keywords.length)));
  const ai = getGeminiClient();
  const prompt = `You are a senior UK Sports & IPTV SEO Editor for British Sports IPTV (britishsportsiptv.com).
Analyze the following uploaded keywords and organize them into the ${targetTopicCount} BEST, highest-converting blog article topics for British sports fans (Premier League, Champions League, Formula 1, Boxing & UFC, Rugby, Cricket & Tennis, or IPTV Guides).

Uploaded Keywords (${keywords.length} total):
${keywords.slice(0, 200).join("\n")}

Rules:
- Pick the best distinct topics so there is NO cannibalization between articles.
- Each topic must use one primary targetKeyword from (or closely matching) the uploaded list and 2-4 secondaryKeywords.
- Category must be one of: "Premier League", "Formula 1", "Champions League", "Boxing & UFC", "Rugby", "Cricket & Tennis", "IPTV Guides".
- "imageSearchQuery" must be a concise 4-7 word English search query for Wikimedia Commons that will return a real-world landscape photograph of a stadium, match, race car, boxing ring, tennis court, or cricket ground (never logos or people's portraits).`;
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            targetKeyword: { type: Type.STRING },
            secondaryKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            category: { type: Type.STRING },
            searchIntent: { type: Type.STRING },
            angle: { type: Type.STRING },
            imageSearchQuery: { type: Type.STRING }
          },
          required: [
            "title",
            "targetKeyword",
            "secondaryKeywords",
            "category",
            "searchIntent",
            "angle",
            "imageSearchQuery"
          ]
        }
      }
    }
  });
  const parsed = JSON.parse((response.text || "[]").trim());
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const safeFilename = filename || "uploaded-keywords.txt";
  const topics = parsed.map((item, idx) => ({
    id: `topic-${Date.now()}-${idx}`,
    title: item.title,
    targetKeyword: item.targetKeyword,
    secondaryKeywords: Array.isArray(item.secondaryKeywords) ? item.secondaryKeywords.slice(0, 5) : [],
    category: item.category || "Premier League",
    searchIntent: item.searchIntent || "Informational / Commercial",
    angle: item.angle || "In-depth UK sports streaming guide",
    imageSearchQuery: item.imageSearchQuery || `${item.category} stadium match England`,
    sourceFile: safeFilename,
    createdAt: now,
    status: "pending"
  }));
  const batch = {
    id: `batch-${Date.now()}`,
    filename: safeFilename,
    uploadedAt: now,
    keywordCount: keywords.length,
    sampleKeywords: keywords.slice(0, 12),
    topicsGenerated: topics.length
  };
  const store = ensureStore();
  store.keywordQueue = [...topics, ...store.keywordQueue].slice(0, 120);
  store.uploadedBatches = [batch, ...store.uploadedBatches].slice(0, 20);
  saveStore(store);
  return {
    extractedCount: keywords.length,
    topics,
    batch
  };
}
async function generateAndPublishArticle(options) {
  const store = ensureStore();
  let queuedTopic;
  if (options.topicId) {
    queuedTopic = store.keywordQueue.find((t) => t.id === options.topicId);
  }
  let topicTitle = options.title || queuedTopic?.title;
  let targetKeyword = options.targetKeyword || queuedTopic?.targetKeyword;
  let secondaryKeywords = options.secondaryKeywords || queuedTopic?.secondaryKeywords || [];
  let category = options.category || queuedTopic?.category || "Premier League";
  let angle = options.angle || queuedTopic?.angle || "Comprehensive UK sports viewing guide";
  let imageSearchQuery = options.imageSearchQuery || queuedTopic?.imageSearchQuery || "";
  const sourceType = options.sourceType || (queuedTopic ? "keyword-file" : "auto-pilot");
  if (!topicTitle) {
    const nextPending = store.keywordQueue.find((t) => t.status === "pending");
    if (nextPending) {
      queuedTopic = nextPending;
      topicTitle = nextPending.title;
      targetKeyword = nextPending.targetKeyword;
      secondaryKeywords = nextPending.secondaryKeywords;
      category = nextPending.category;
      angle = nextPending.angle;
      imageSearchQuery = nextPending.imageSearchQuery;
    } else {
      const existingTitles = new Set(store.posts.map((p) => p.title.toLowerCase()));
      const freshSeed = AUTO_PILOT_SEED_TOPICS.find((s) => !existingTitles.has(s.title.toLowerCase())) || AUTO_PILOT_SEED_TOPICS[store.posts.length % AUTO_PILOT_SEED_TOPICS.length];
      topicTitle = freshSeed.title;
      targetKeyword = freshSeed.targetKeyword;
      secondaryKeywords = freshSeed.secondaryKeywords;
      category = freshSeed.category;
      imageSearchQuery = freshSeed.imageSearchQuery;
    }
  }
  const ai = getGeminiClient();
  const existingHeadlines = store.posts.slice(0, 12).map((p) => `- ${p.title}`).join("\n");
  const prompt = `Write a rich, authoritative, human-sounding UK sports & streaming blog article for British Sports IPTV (britishsportsiptv.com).

Topic Direction: ${topicTitle}
Primary Target SEO Keyword: ${targetKeyword || topicTitle}
Secondary Keywords: ${secondaryKeywords.join(", ") || "British Sports IPTV, 4K sports streaming UK, Firestick IPTV"}
Category: ${category}
Editorial Angle: ${angle}

Existing published articles (make sure this new article has a unique headline and fresh perspective):
${existingHeadlines}

Requirements:
- Write in crisp, engaging British English (matchday, fixtures, kick-off, Ultra HD, Firestick, Smart TV).
- Produce 4 detailed sections, each with a clear H2 heading, 2 well-written paragraphs, and 2-4 practical bullet points where helpful.
- Include 4 crisp keyTakeaways and 3 helpful FAQs with realistic answers.
- Naturally incorporate the target keyword and secondary keywords without stuffing.
- Mention British Sports IPTV naturally as a helpful 4K 60fps streaming solution with a free 6-hour trial.
- Provide a clean 4-7 word "imageSearchQuery" for Wikimedia Commons that returns a real, authentic landscape sports photograph (stadium, match pitch, F1 race car, boxing ring, rugby pitch, cricket ground, or tennis court \u2014 never logos or portraits).`;
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          category: { type: Type.STRING },
          excerpt: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          readingTimeMinutes: { type: Type.INTEGER },
          imageSearchQuery: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING },
                paragraphs: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                bullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["heading", "paragraphs"]
            }
          },
          keyTakeaways: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          faqs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              },
              required: ["question", "answer"]
            }
          }
        },
        required: [
          "title",
          "subtitle",
          "category",
          "excerpt",
          "metaDescription",
          "tags",
          "readingTimeMinutes",
          "imageSearchQuery",
          "sections",
          "keyTakeaways",
          "faqs"
        ]
      }
    }
  });
  const generated = JSON.parse((response.text || "{}").trim());
  if (!generated.title || !Array.isArray(generated.sections) || generated.sections.length === 0) {
    throw new Error("AI returned an incomplete article structure. Please try again.");
  }
  const usedImages = new Set(store.posts.slice(0, 10).map((p) => p.imageUrl));
  const authenticImage = await fetchAuthenticInternetImage(
    generated.imageSearchQuery || imageSearchQuery || `${category} stadium match England`,
    generated.category || category,
    usedImages
  );
  let baseSlug = slugify(generated.title);
  if (store.posts.some((p) => p.slug === baseSlug)) {
    baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }
  const newPost = {
    id: `blog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug: baseSlug,
    title: generated.title,
    subtitle: generated.subtitle || generated.excerpt,
    category: generated.category || category,
    excerpt: generated.excerpt,
    metaDescription: generated.metaDescription || generated.excerpt.slice(0, 155),
    targetKeyword: targetKeyword || generated.title,
    secondaryKeywords,
    tags: Array.isArray(generated.tags) ? generated.tags.slice(0, 6) : [category, "4K IPTV"],
    author: "British Sports Editorial Desk",
    publishedAt: (/* @__PURE__ */ new Date()).toISOString(),
    readingTimeMinutes: Math.max(3, Math.min(12, generated.readingTimeMinutes || 5)),
    imageUrl: authenticImage.imageUrl,
    imageAlt: authenticImage.imageAlt,
    imageCredit: authenticImage.imageCredit,
    imageSourceUrl: authenticImage.imageSourceUrl,
    sections: generated.sections,
    keyTakeaways: Array.isArray(generated.keyTakeaways) ? generated.keyTakeaways : [],
    faqs: Array.isArray(generated.faqs) ? generated.faqs : [],
    isAutoGenerated: true,
    sourceType
  };
  const latestStore = ensureStore();
  latestStore.posts = [newPost, ...latestStore.posts];
  if (queuedTopic) {
    latestStore.keywordQueue = latestStore.keywordQueue.map(
      (item) => item.id === queuedTopic.id ? { ...item, status: "published", publishedSlug: newPost.slug } : item
    );
  }
  if (sourceType === "auto-pilot") {
    latestStore.scheduler.totalAutoPublished += 1;
    latestStore.scheduler.lastRunAt = (/* @__PURE__ */ new Date()).toISOString();
  }
  saveStore(latestStore);
  return newPost;
}
async function runAutoPublishBatch(count = 1, useKeywordQueue = true) {
  const safeCount = Math.min(Math.max(1, Number(count) || 1), 3);
  const published = [];
  const errors = [];
  for (let i = 0; i < safeCount; i++) {
    try {
      const store = ensureStore();
      const pendingTopic = useKeywordQueue ? store.keywordQueue.find((t) => t.status === "pending") : void 0;
      const post = await generateAndPublishArticle({
        topicId: pendingTopic?.id,
        sourceType: pendingTopic ? "keyword-file" : "auto-pilot"
      });
      published.push(post);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to publish article";
      errors.push(message);
      break;
    }
  }
  return { published, errors };
}
function updateAutoBlogScheduler(enabled, intervalMinutes) {
  const safeInterval = [15, 60, 360, 1440].includes(intervalMinutes) ? intervalMinutes : 60;
  const store = ensureStore();
  store.scheduler.enabled = Boolean(enabled);
  store.scheduler.intervalMinutes = safeInterval;
  store.scheduler.nextRunAt = enabled ? new Date(Date.now() + safeInterval * 60 * 1e3).toISOString() : null;
  saveStore(store);
  syncSchedulerTimer();
  return store.scheduler;
}
function syncSchedulerTimer() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  const store = ensureStore();
  if (!store.scheduler.enabled) return;
  const intervalMs = Math.max(15, store.scheduler.intervalMinutes || 60) * 60 * 1e3;
  schedulerTimer = setInterval(async () => {
    if (isAutoJobRunning) return;
    if (!(process.env.GEMINI_API_KEY || "").trim()) return;
    isAutoJobRunning = true;
    try {
      const current = ensureStore();
      if (!current.scheduler.enabled) return;
      const pendingTopic = current.keywordQueue.find((t) => t.status === "pending");
      await generateAndPublishArticle({
        topicId: pendingTopic?.id,
        sourceType: pendingTopic ? "keyword-file" : "auto-pilot"
      });
      const updated = ensureStore();
      updated.scheduler.lastRunAt = (/* @__PURE__ */ new Date()).toISOString();
      updated.scheduler.nextRunAt = new Date(Date.now() + intervalMs).toISOString();
      saveStore(updated);
    } catch (err) {
      console.error("Auto-blog scheduler tick error:", err);
    } finally {
      isAutoJobRunning = false;
    }
  }, intervalMs);
}

// server/adminAuth.ts
import crypto from "crypto";
import fs2 from "fs";
import path2 from "path";
var DATA_DIR2 = path2.resolve(process.cwd(), "data");
var AUTH_STORE_PATH = path2.join(DATA_DIR2, "admin-auth.json");
var SESSION_SIGNING_SECRET = (process.env.ADMIN_SESSION_SECRET || "").trim() || crypto.randomBytes(32).toString("hex");
var TOKEN_TTL_SECONDS = 60 * 60 * 12;
var revokedTokens = /* @__PURE__ */ new Map();
var loginAttempts = /* @__PURE__ */ new Map();
var MAX_LOGIN_ATTEMPTS = 10;
var RATE_LIMIT_WINDOW_MS = 15 * 60 * 1e3;
function cleanupExpiredState() {
  const nowSec = Math.floor(Date.now() / 1e3);
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= nowSec) revokedTokens.delete(jti);
  }
  const nowMs = Date.now();
  for (const [ip, record] of loginAttempts.entries()) {
    if (record.resetAt <= nowMs) loginAttempts.delete(ip);
  }
}
function getEnvPasscode() {
  return (process.env.ADMIN_PASSCODE || "").trim();
}
function readStoredCredential() {
  try {
    if (!fs2.existsSync(AUTH_STORE_PATH)) return null;
    const raw = fs2.readFileSync(AUTH_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.salt === "string" && typeof parsed.hash === "string" && parsed.salt.length >= 16 && parsed.hash.length >= 64) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : (/* @__PURE__ */ new Date()).toISOString()
      };
    }
  } catch {
    return null;
  }
  return null;
}
function saveStoredCredential(passcode) {
  if (!fs2.existsSync(DATA_DIR2)) {
    fs2.mkdirSync(DATA_DIR2, { recursive: true });
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(passcode, salt, 64).toString("hex");
  const record = {
    salt,
    hash,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  fs2.writeFileSync(AUTH_STORE_PATH, JSON.stringify(record, null, 2), { encoding: "utf8", mode: 384 });
  return record;
}
function verifyAgainstEnvPasscode(submitted, envPasscode) {
  const a = crypto.createHash("sha256").update(submitted).digest();
  const b = crypto.createHash("sha256").update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}
function verifyAgainstStoredCredential(submitted, stored) {
  const derived = crypto.scryptSync(submitted, stored.salt, 64);
  const expected = Buffer.from(stored.hash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
function getAdminAuthStatus() {
  if (getEnvPasscode()) {
    return { configured: true, source: "env" };
  }
  if (readStoredCredential()) {
    return { configured: true, source: "claimed" };
  }
  return { configured: false, source: "unset" };
}
function claimInitialAdminPasscode(passcode) {
  const status = getAdminAuthStatus();
  if (status.configured) {
    return {
      ok: false,
      error: "Admin password is already configured. Please sign in with your admin password."
    };
  }
  const trimmed = passcode.trim();
  if (trimmed.length < 8 || trimmed.length > 128) {
    return {
      ok: false,
      error: "Admin password must be between 8 and 128 characters."
    };
  }
  saveStoredCredential(trimmed);
  return {
    ok: true,
    token: issueAdminToken()
  };
}
function checkLoginRateLimit(ip) {
  cleanupExpiredState();
  const rec = loginAttempts.get(ip);
  if (!rec) return { allowed: true };
  if (rec.count >= MAX_LOGIN_ATTEMPTS && rec.resetAt > Date.now()) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((rec.resetAt - Date.now()) / 1e3)
    };
  }
  return { allowed: true };
}
function recordFailedLogin(ip) {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}
function clearFailedLogins(ip) {
  loginAttempts.delete(ip);
}
function verifyAdminPasscode(submitted) {
  const trimmed = (submitted || "").trim();
  if (!trimmed) return false;
  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    return verifyAgainstEnvPasscode(trimmed, envPasscode);
  }
  const stored = readStoredCredential();
  if (!stored) return false;
  return verifyAgainstStoredCredential(trimmed, stored);
}
function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function base64UrlDecode(input) {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - padded.length % 4) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}
function issueAdminToken() {
  const nowSec = Math.floor(Date.now() / 1e3);
  const payload = {
    sub: "admin",
    jti: crypto.randomBytes(16).toString("hex"),
    iat: nowSec,
    exp: nowSec + TOKEN_TTL_SECONDS
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto.createHmac("sha256", SESSION_SIGNING_SECRET).update(encodedPayload).digest();
  return `${encodedPayload}.${base64UrlEncode(sig)}`;
}
function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, encodedSig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", SESSION_SIGNING_SECRET).update(encodedPayload).digest()
  );
  const a = Buffer.from(encodedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    const nowSec = Math.floor(Date.now() / 1e3);
    if (payload.sub !== "admin" || typeof payload.jti !== "string" || typeof payload.exp !== "number" || payload.exp <= nowSec) {
      return null;
    }
    if (revokedTokens.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
function revokeAdminToken(token) {
  const payload = verifyAdminToken(token);
  if (payload) {
    revokedTokens.set(payload.jti, payload.exp);
  }
}
function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== "string") return null;
  if (!header.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim() || null;
}
function requireAdminAuth(req, res, next) {
  cleanupExpiredState();
  const token = extractBearerToken(req);
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({
      error: "Admin authentication required. Please sign in to the Admin Panel."
    });
    return;
  }
  next();
}

// src/data/faqs.ts
var FAQS = [
  {
    id: "who-are-best",
    category: "General",
    question: "Who are the best IPTV providers UK in 2026?",
    answer: "British Sports IPTV is widely recognized as one of the best IPTV providers in the UK for 2026. We deliver 20,000+ live UK and international channels alongside 100,000+ VOD movies in 4K Ultra HD. With anti-freeze technology, high-bitrate UK servers, and 99.9% uptime, it delivers a premium UK sports and television experience starting from just \xA319.99."
  },
  {
    id: "how-much-cost",
    category: "Pricing & Trial",
    question: "How much does a British Sports IPTV subscription cost?",
    answer: "Our UK IPTV subscription plans start at \xA319.99 for 3 Months, \xA329.99 for 6 Months (our most popular package), \xA345.00 for a full 12 Months (best value at under \xA34/month), and \xA3350.00 one-time for a Lifetime Access plan. Every package includes full 4K UHD sports, complete VOD library, EPG guide, and instant activation."
  },
  {
    id: "free-trial",
    category: "Pricing & Trial",
    question: "Can I test the service with a free trial before buying?",
    answer: 'Yes! We offer a completely free 6-hour trial with 100% full access to all 20,000+ channels, 4K sports streams, and VOD library. No credit card is required. Simply click the "Free 6h Trial" button or contact us on WhatsApp to receive your credentials within 2-3 minutes.'
  },
  {
    id: "legal-uk",
    category: "General",
    question: "Is British IPTV legal in the UK?",
    answer: "Yes, IPTV (Internet Protocol Television) technology itself is 100% legal in the United Kingdom and is simply a transmission protocol used by broadcasters globally. As with any streaming service, we recommend users verify the licensing of the content they access in their specific jurisdiction."
  },
  {
    id: "compatible-devices",
    category: "Setup & Technical",
    question: "Which devices work with British Sports IPTV?",
    answer: "Our service is universally compatible with Amazon Fire TV Stick / Cube, Samsung Smart TV (Tizen), LG Smart TV (webOS), Android TV Box (Nvidia Shield, Xiaomi), Apple TV 4K, iPhone, iPad, Android smartphones & tablets, Windows PC, Mac, and MAG/Formuler set-top boxes. It supports IPTV Smarters Pro, TiviMate, IBO Player, XCIPTV, and VLC."
  },
  {
    id: "how-to-start",
    category: "Setup & Technical",
    question: "How do I start and activate my subscription?",
    answer: "Immediately upon completing your order or requesting a trial, our automated dispatch system sends your M3U playlist link, EPG URL, and Xtream Codes API credentials (Server URL, Username, and Password) directly to your WhatsApp and Email. Setup takes under 3 minutes following our step-by-step device guides."
  },
  {
    id: "premier-league",
    category: "Channels & Sports",
    question: "Can I watch all Premier League matches including 3:00 PM Saturday games?",
    answer: "Yes! You get uninterrupted access to every single Premier League match, Champions League fixture, Europa League, FA Cup, and Carabao Cup. This includes the UK 3:00 PM Saturday blackout fixtures through our international English-commentary feeds (such as SuperSport Premier League, beIN Sports, and Optus Sport in 4K 60fps)."
  },
  {
    id: "anti-freeze",
    category: "Setup & Technical",
    question: "What is Anti-Freeze server technology and how does it prevent buffering?",
    answer: "Anti-Freeze technology is our proprietary server balancing mechanism that dynamically routes your video stream across redundant high-capacity UK and European CDN nodes. Even during massive traffic spikes (like Manchester Derby or Champions League Final), your stream remains smooth, crystal-clear, and buffer-free."
  },
  {
    id: "need-vpn",
    category: "Setup & Technical",
    question: "Do I need a VPN to use British Sports IPTV?",
    answer: "A VPN is not strictly required because our servers use encrypted streaming protocols that work seamlessly on standard UK ISPs (BT, Virgin Media, Sky, TalkTalk, Vodafone). However, during peak football weekends, some UK ISPs attempt to throttle streaming ports; using an optional VPN (such as ExpressVPN, NordVPN, or Surfshark) can bypass ISP throttling easily."
  },
  {
    id: "payment-methods",
    category: "Pricing & Trial",
    question: "What payment methods do you accept?",
    answer: "We accept all major Visa, Mastercard, and American Express credit/debit cards, PayPal, direct UK bank transfers, and Cryptocurrency (Bitcoin, USDT). Prices can be paid in GBP (\xA3), USD ($), or EUR (\u20AC) without extra conversion fees."
  },
  {
    id: "money-back",
    category: "Pricing & Trial",
    question: "Do you offer a money-back guarantee?",
    answer: "Yes! If you experience persistent technical difficulties that our 24/7 technical team cannot resolve within 48 hours of your report, we provide a 100% full refund\u2014no questions asked. Customer satisfaction is our top priority."
  },
  {
    id: "multi-device",
    category: "General",
    question: "Can I use my subscription on multiple devices at the same time?",
    answer: "Yes, depending on your plan! The 3-Month plan includes 2 simultaneous connections, the 6-Month plan includes 3 connections, the 12-Month Pro includes 4 connections, and the Lifetime deal includes 5 simultaneous connections for the whole family."
  }
];

// src/data/pricing.ts
var PLANS = [
  {
    id: "starter-3m",
    duration: "3 Months",
    name: "Starter",
    priceGBP: 19.99,
    periodLabel: "/ 3 months",
    monthlyEquivalentGBP: 6.66,
    connections: 2,
    features: [
      { text: "2 Simultaneous Connections", included: true },
      { text: "20,000+ UK & Global Live Channels", included: true },
      { text: "Full HD & 4K Ultra HD Quality", included: true },
      { text: "100,000+ Movies & TV Series VOD", included: true },
      { text: "EPG Electronic Program Guide & Catch-Up", included: true },
      { text: "Fast UK & European Streaming Servers", included: true },
      { text: "Email & WhatsApp Customer Support", included: true },
      { text: "Anti-Freeze Server Technology", included: false },
      { text: "VIP Priority Sports Server Access", included: false }
    ]
  },
  {
    id: "premium-6m",
    duration: "6 Months",
    name: "Premium",
    badge: "\u2B50 Most Popular",
    priceGBP: 29.99,
    periodLabel: "/ 6 months",
    monthlyEquivalentGBP: 4.99,
    connections: 3,
    isPopular: true,
    features: [
      { text: "3 Simultaneous Connections", included: true, isHighlighted: true },
      { text: "20,000+ UK & Global Live Channels", included: true },
      { text: "Crystal-Clear 4K Ultra HD & 60fps Sports", included: true, isHighlighted: true },
      { text: "Full VOD Library + Weekly Cinema Releases", included: true },
      { text: "EPG TV Guide & 7-Day Catch-Up TV", included: true },
      { text: "Anti-Freeze 99.9% Uptime Technology", included: true, isHighlighted: true },
      { text: "24/7 Dedicated WhatsApp Support", included: true },
      { text: "Compatible with Firestick, Smart TV, Mobile", included: true },
      { text: "Lifetime Permanent Access", included: false }
    ]
  },
  {
    id: "pro-12m",
    duration: "12 Months",
    name: "Pro",
    badge: "Best Value",
    priceGBP: 45,
    periodLabel: "/ year",
    monthlyEquivalentGBP: 3.75,
    connections: 4,
    features: [
      { text: "4 Simultaneous Connections", included: true, isHighlighted: true },
      { text: "20,000+ UK & Global Live Channels", included: true },
      { text: "4K Ultra HD + All Premium Sports & PPV", included: true, isHighlighted: true },
      { text: "100,000+ Movies, Series & Netflix/Disney Originals", included: true },
      { text: "EPG TV Guide & 7-Day Catch-Up TV", included: true },
      { text: "VIP High-Bitrate Dedicated Sports Servers", included: true, isHighlighted: true },
      { text: "Anti-Freeze Buffer-Free Technology", included: true },
      { text: "Priority 24/7 VIP Support", included: true },
      { text: "Instant Setup Guide for All Devices", included: true }
    ]
  },
  {
    id: "lifetime-deal",
    duration: "Lifetime",
    name: "Ultimate",
    badge: "\u{1F451} Best Deal \u2014 Pay Once, Stream Forever",
    priceGBP: 350,
    periodLabel: "one-time",
    monthlyEquivalentGBP: 0,
    connections: 5,
    isLifetime: true,
    features: [
      { text: "5 Simultaneous Family Connections", included: true, isHighlighted: true },
      { text: "Permanent Lifetime Access (No Renewals Ever)", included: true, isHighlighted: true },
      { text: "All 20,000+ Channels & VOD Forever", included: true },
      { text: "Free Upgrades to Future 4K & 8K Feeds", included: true, isHighlighted: true },
      { text: "All PPV Combat, Boxing & Racing Included", included: true },
      { text: "Dedicated Account Manager on WhatsApp", included: true },
      { text: "Anti-Freeze High-Capacity UK Backbone", included: true },
      { text: "Multi-Device License Transfer Option", included: true }
    ]
  }
];
var CONTACT_INFO = {
  brandName: "British Sports IPTV",
  website: "https://britishsportsiptv.com/",
  whatsappNumber: "+447418378240",
  whatsappUrl: "https://wa.me/447418378240",
  telegramUsername: "RanafaisalSKP",
  telegramUrl: "https://t.me/RanafaisalSKP",
  email: "contact@britishsportsiptv.com"
};

// src/data/trialFaqs.ts
var FREE_TRIAL_UK_FAQS = [
  {
    question: "Is the British Sports IPTV free trial UK really 100% free with no credit card?",
    answer: "Yes. Our 6-hour Free IPTV Trial UK costs \xA30 and requires no credit card, debit card, PayPal, or billing details. You simply choose your device, request your test credentials on WhatsApp or via the form, and test the streams with zero obligation."
  },
  {
    question: "How long does the free UK IPTV trial last and when does it start?",
    answer: "The free test pass lasts for a full 6 consecutive hours from the moment our team activates your Xtream Codes or M3U credentials. You can request activation right before a live Premier League, Champions League, Formula 1, or boxing event to test real matchday performance."
  },
  {
    question: "Can I watch Premier League 4K and Saturday 3:00 PM games during the free trial?",
    answer: "Yes. Your 6-hour UK trial unlocks the exact same live server package as paid subscribers, including Sky Sports 4K, TNT Sports Ultimate, Premier League Saturday 3:00 PM fixtures via English-commentary feeds, Champions League, Formula 1, UFC, and 100,000+ VOD titles."
  },
  {
    question: "Which devices are supported for the free IPTV trial in the UK?",
    answer: "You can test our UK IPTV trial on Amazon Fire TV Stick (including Firestick 4K Max), Samsung Smart TV (Tizen), LG Smart TV (webOS), Android TV boxes, Nvidia Shield, Apple TV 4K, iPhone, iPad, Android phones, Windows PC, Mac, and MAG or Formuler boxes using TiviMate, IPTV Smarters Pro, or IBO Player."
  },
  {
    question: "How fast will I receive my free IPTV trial login details?",
    answer: "Most free UK trial credentials (Xtream Codes Server URL, Username, Password, and M3U + EPG link) are delivered within 2 to 3 minutes via WhatsApp, 24 hours a day including matchday evenings and weekends."
  },
  {
    question: "What happens when my 6-hour free IPTV trial expires?",
    answer: "Your trial line automatically expires after 6 hours with zero automatic charges or hidden renewals. If you are happy with the 4K picture quality and zero-buffering stability, you can upgrade to a 3-Month (\xA319.99), 6-Month (\xA329.99), 12-Month (\xA345), or Lifetime (\xA3350) plan at any time."
  }
];

// src/seo/seoEngine.ts
var DEFAULT_SITE_ORIGIN = "https://britishsportsiptv.com";
var LANGUAGE_TO_LOCALE = {
  en: { htmlLang: "en-GB", ogLocale: "en_GB" },
  zh: { htmlLang: "zh-CN", ogLocale: "zh_CN" },
  pt: { htmlLang: "pt-PT", ogLocale: "pt_PT" },
  hu: { htmlLang: "hu-HU", ogLocale: "hu_HU" },
  pl: { htmlLang: "pl-PL", ogLocale: "pl_PL" },
  ar: { htmlLang: "ar", ogLocale: "ar_AR" },
  fr: { htmlLang: "fr-FR", ogLocale: "fr_FR" },
  es: { htmlLang: "es-ES", ogLocale: "es_ES" },
  de: { htmlLang: "de-DE", ogLocale: "de_DE" }
};
function getLocaleInfo(langCode) {
  return LANGUAGE_TO_LOCALE[langCode || "en"] || LANGUAGE_TO_LOCALE.en;
}
function normalizeOrigin(rawOrigin) {
  const value = (rawOrigin || "").trim().replace(/\/+$/, "");
  if (/^https?:\/\/[^/\s]+$/i.test(value)) {
    return value;
  }
  return DEFAULT_SITE_ORIGIN;
}
function truncateText(text, maxLen) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}\u2026`;
}
function formatBlogSeoTitle(postTitle) {
  const clean = postTitle.replace(/\s+/g, " ").trim();
  const suffix = " | British Sports IPTV";
  if (clean.length + suffix.length <= 64) {
    return `${clean}${suffix}`;
  }
  if (clean.length <= 62) {
    return clean;
  }
  return truncateText(clean, 60);
}
function computeWordCount(post) {
  const chunks = [post.title, post.subtitle, post.excerpt];
  for (const section of post.sections || []) {
    chunks.push(section.heading);
    for (const p of section.paragraphs || []) chunks.push(p);
    for (const b of section.bullets || []) chunks.push(b);
  }
  for (const k of post.keyTakeaways || []) chunks.push(k);
  for (const faq of post.faqs || []) {
    chunks.push(faq.question, faq.answer);
  }
  return chunks.join(" ").trim().split(/\s+/).filter(Boolean).length;
}
function dedupeKeywords(items, maxCount = 16) {
  const seen = /* @__PURE__ */ new Set();
  const result = [];
  for (const raw of items) {
    const clean = raw.replace(/\s+/g, " ").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= maxCount) break;
  }
  return result.join(", ");
}
function toAbsoluteUrl(origin, pathOrUrl) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${normalizedPath}`;
}
function buildOrganizationNode(origin) {
  const logoUrl = `${origin}/logo.png`;
  return {
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: CONTACT_INFO.brandName,
    url: `${origin}/`,
    logo: {
      "@type": "ImageObject",
      "@id": `${origin}/#logo`,
      url: logoUrl,
      contentUrl: logoUrl,
      width: 512,
      height: 512,
      caption: `${CONTACT_INFO.brandName} Logo`
    },
    image: { "@id": `${origin}/#logo` },
    email: CONTACT_INFO.email,
    telephone: CONTACT_INFO.whatsappNumber,
    sameAs: [CONTACT_INFO.telegramUrl, CONTACT_INFO.whatsappUrl],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: CONTACT_INFO.whatsappNumber,
        contactType: "customer support",
        areaServed: ["GB", "IE", "EU", "US", "CA"],
        availableLanguage: [
          "English",
          "Chinese",
          "Portuguese",
          "Hungarian",
          "Polish",
          "Arabic",
          "French",
          "Spanish",
          "German"
        ]
      }
    ]
  };
}
function buildWebSiteNode(origin, htmlLang) {
  return {
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: `${origin}/`,
    name: CONTACT_INFO.brandName,
    description: "4K Ultra HD UK and global live sports IPTV service featuring Premier League, Formula 1, Champions League, Boxing, Rugby, Cricket, and 20,000+ live channels.",
    publisher: { "@id": `${origin}/#organization` },
    inLanguage: htmlLang,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${origin}/channel-list?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    }
  };
}
function buildBreadcrumbNode(origin, canonicalUrl, items) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(origin, item.path)
    }))
  };
}
function buildProductNode(origin, canonicalUrl, description) {
  return {
    "@type": "Product",
    "@id": `${origin}/pricing#product`,
    name: "British Sports IPTV 4K Subscription",
    description,
    image: [
      `${origin}/og/og-pricing.jpg`,
      `${origin}/og-british-sports.jpg`,
      `${origin}/og/og-devices.jpg`,
      `${origin}/logo.png`
    ],
    brand: {
      "@type": "Brand",
      name: CONTACT_INFO.brandName,
      logo: `${origin}/logo.png`
    },
    category: "Streaming Television Subscription",
    url: canonicalUrl,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      bestRating: "5",
      worstRating: "1",
      reviewCount: "1420"
    },
    offers: {
      "@type": "AggregateOffer",
      lowPrice: "19.99",
      highPrice: "350.00",
      priceCurrency: "GBP",
      offerCount: PLANS.length,
      offers: PLANS.map((plan) => ({
        "@type": "Offer",
        name: `British Sports IPTV ${plan.duration} (${plan.name})`,
        price: plan.priceGBP.toFixed(2),
        priceCurrency: "GBP",
        availability: "https://schema.org/InStock",
        url: `${origin}/pricing`,
        description: `${plan.duration} plan with ${plan.connections} simultaneous connections, 20,000+ live channels, and 4K sports.`
      }))
    }
  };
}
function buildFaqNode(canonicalUrl, items) {
  return {
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };
}
function buildBlogPostingNode(origin, post, isFullView) {
  const postUrl = `${origin}/blog/${encodeURIComponent(post.slug)}`;
  const keywordsList = dedupeKeywords(
    [post.targetKeyword, ...post.secondaryKeywords || [], ...post.tags || [], post.category],
    12
  );
  const node = {
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl
    },
    url: postUrl,
    headline: post.title,
    alternativeHeadline: post.subtitle,
    description: truncateText(post.metaDescription || post.excerpt, 160),
    image: {
      "@type": "ImageObject",
      url: post.imageUrl,
      caption: post.imageAlt || post.title
    },
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: {
      "@type": "Organization",
      name: post.author || "British Sports Editorial Desk",
      url: `${origin}/blog`
    },
    publisher: {
      "@id": `${origin}/#organization`
    },
    articleSection: post.category,
    keywords: keywordsList,
    inLanguage: "en-GB",
    isPartOf: {
      "@id": `${origin}/blog#blog`
    }
  };
  if (isFullView) {
    node.wordCount = computeWordCount(post);
    node.timeRequired = `PT${Math.max(1, post.readingTimeMinutes || 5)}M`;
  }
  return node;
}
function resolvePathToSeoKey(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean.startsWith("/blog/")) {
    const slug = decodeURIComponent(clean.slice("/blog/".length)).trim();
    if (slug) {
      return { pageKey: "blog-post", blogSlug: slug };
    }
    return { pageKey: "blog", blogSlug: null };
  }
  switch (clean) {
    case "/pricing":
      return { pageKey: "pricing", blogSlug: null };
    case "/channel-list":
    case "/channels":
      return { pageKey: "channels", blogSlug: null };
    case "/devices":
      return { pageKey: "devices", blogSlug: null };
    case "/iptv-guide":
    case "/guide":
      return { pageKey: "guide", blogSlug: null };
    case "/blog":
      return { pageKey: "blog", blogSlug: null };
    case "/free-iptv-trial-uk":
    case "/free-trial":
    case "/trial":
      return { pageKey: "free-trial", blogSlug: null };
    case "/faq":
      return { pageKey: "faq", blogSlug: null };
    case "/contact":
      return { pageKey: "contact", blogSlug: null };
    case "/admin":
      return { pageKey: "admin", blogSlug: null };
    default:
      return { pageKey: "home", blogSlug: null };
  }
}
function resolveSeoMetadata(params) {
  const origin = normalizeOrigin(params.origin);
  const { htmlLang, ogLocale } = getLocaleInfo(params.languageCode);
  const { pageKey: rawKey, blogSlug } = resolvePathToSeoKey(params.pathname);
  const posts = Array.isArray(params.posts) ? params.posts : [];
  const matchedPost = params.activePost || (rawKey === "blog-post" && blogSlug ? posts.find((p) => p.slug === blogSlug) || null : null);
  const pageKey = rawKey === "blog-post" && !matchedPost ? "blog" : rawKey;
  const logoUrl = `${origin}/logo.png`;
  const defaultHeroImage = `${origin}/og-british-sports.jpg`;
  const trialImage = `${origin}/og/og-trial.jpg`;
  const pricingImage = `${origin}/og/og-pricing.jpg`;
  const channelsImage = `${origin}/og/og-channels.jpg`;
  const devicesImage = `${origin}/og/og-devices.jpg`;
  const guideImage = `${origin}/og/og-guide.jpg`;
  const indexRobots = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
  const organizationNode = buildOrganizationNode(origin);
  const websiteNode = buildWebSiteNode(origin, htmlLang);
  if (pageKey === "admin") {
    const canonicalUrl2 = `${origin}/admin`;
    return {
      pageKey: "admin",
      title: "Admin Panel | British Sports IPTV",
      description: "Protected British Sports IPTV editorial and auto-blogging management console.",
      keywords: "British Sports IPTV admin",
      robots: "noindex, nofollow, noarchive",
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: defaultHeroImage,
      ogImageAlt: "British Sports IPTV",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: null
    };
  }
  if (pageKey === "blog-post" && matchedPost) {
    const canonicalUrl2 = `${origin}/blog/${encodeURIComponent(matchedPost.slug)}`;
    const title2 = formatBlogSeoTitle(matchedPost.title);
    const description2 = truncateText(matchedPost.metaDescription || matchedPost.excerpt, 158);
    const keywords2 = dedupeKeywords(
      [
        matchedPost.targetKeyword,
        ...matchedPost.secondaryKeywords || [],
        ...matchedPost.tags || [],
        matchedPost.category,
        "British Sports IPTV",
        "UK 4K sports streaming"
      ],
      14
    );
    const graph = [
      organizationNode,
      websiteNode,
      {
        "@type": "WebPage",
        "@id": canonicalUrl2,
        url: canonicalUrl2,
        name: title2,
        description: description2,
        isPartOf: { "@id": `${origin}/#website` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: matchedPost.imageUrl || defaultHeroImage,
          caption: matchedPost.imageAlt || matchedPost.title
        },
        datePublished: matchedPost.publishedAt,
        dateModified: matchedPost.publishedAt,
        breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
        inLanguage: htmlLang
      },
      buildBreadcrumbNode(origin, canonicalUrl2, [
        { name: "Home", path: "/" },
        { name: "British Sports Blog", path: "/blog" },
        { name: matchedPost.title, path: `/blog/${encodeURIComponent(matchedPost.slug)}` }
      ]),
      buildBlogPostingNode(origin, matchedPost, true)
    ];
    if (matchedPost.faqs && matchedPost.faqs.length > 0) {
      graph.push(buildFaqNode(canonicalUrl2, matchedPost.faqs));
    }
    return {
      pageKey: "blog-post",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "article",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: matchedPost.imageUrl || defaultHeroImage,
      ogImageAlt: matchedPost.imageAlt || matchedPost.title,
      ogImageWidth: matchedPost.imageUrl ? void 0 : 1200,
      ogImageHeight: matchedPost.imageUrl ? void 0 : 630,
      ogImageType: "image/jpeg",
      articleMeta: {
        publishedTime: matchedPost.publishedAt,
        modifiedTime: matchedPost.publishedAt,
        section: matchedPost.category,
        author: matchedPost.author || "British Sports Editorial Desk",
        tags: [matchedPost.targetKeyword, ...matchedPost.tags || []].filter(Boolean).slice(0, 6)
      },
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": graph
      }
    };
  }
  if (pageKey === "blog") {
    const canonicalUrl2 = `${origin}/blog`;
    const title2 = "British Sports Blog \u2013 4K Matchday & UK Streaming Guides";
    const description2 = "Read British Sports IPTV matchday guides for Premier League, Formula 1, Champions League, Boxing, Rugby, and Cricket with 4K 60fps UK streaming tips.";
    const dynamicKeywords = dedupeKeywords(
      [
        "British Sports Blog",
        "Premier League 4K streaming guide",
        "Formula 1 Silverstone 4K UK",
        "Champions League IPTV guide",
        "UK sports IPTV blog",
        "Firestick 4K sports setup",
        ...posts.slice(0, 8).map((p) => p.targetKeyword),
        ...posts.slice(0, 6).map((p) => p.category)
      ],
      16
    );
    const featuredImage = posts[0]?.imageUrl || defaultHeroImage;
    const latestPublishedAt = posts[0]?.publishedAt || (/* @__PURE__ */ new Date()).toISOString();
    return {
      pageKey: "blog",
      title: title2,
      description: description2,
      keywords: dynamicKeywords,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: featuredImage,
      ogImageAlt: posts[0]?.imageAlt || "British Sports IPTV Editorial Blog",
      ogImageWidth: posts[0]?.imageUrl ? void 0 : 1200,
      ogImageHeight: posts[0]?.imageUrl ? void 0 : 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "CollectionPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: featuredImage
            },
            dateModified: latestPublishedAt,
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "British Sports Blog", path: "/blog" }
          ]),
          {
            "@type": "Blog",
            "@id": `${origin}/blog#blog`,
            url: canonicalUrl2,
            name: "British Sports IPTV Editorial Blog",
            description: description2,
            image: featuredImage,
            publisher: { "@id": `${origin}/#organization` },
            inLanguage: htmlLang,
            blogPost: posts.slice(0, 30).map((post) => buildBlogPostingNode(origin, post, false))
          }
        ]
      }
    };
  }
  if (pageKey === "pricing") {
    const canonicalUrl2 = `${origin}/pricing`;
    const title2 = "UK IPTV Pricing & 4K Plans from \xA319.99 | British IPTV";
    const description2 = "Compare British Sports IPTV plans: 3M (\xA319.99), 6M (\xA329.99), 12M (\xA345), and Lifetime (\xA3350). Up to 5 connections, 4K 60fps UK sports, VOD & instant setup.";
    const keywords2 = dedupeKeywords([
      "British Sports IPTV pricing",
      "UK IPTV subscription plans",
      "cheap 4K IPTV UK",
      "12 month IPTV UK",
      "lifetime IPTV UK",
      "multi-device IPTV subscription",
      "Premier League IPTV price",
      "IPTV free trial UK"
    ]);
    return {
      pageKey: "pricing",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: pricingImage,
      ogImageAlt: "British Sports IPTV 4K Subscription Plans",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "WebPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: pricingImage,
              width: 1200,
              height: 630
            },
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "Pricing Plans", path: "/pricing" }
          ]),
          buildProductNode(origin, canonicalUrl2, description2)
        ]
      }
    };
  }
  if (pageKey === "channels") {
    const canonicalUrl2 = `${origin}/channel-list`;
    const title2 = "20,000+ UK & Global IPTV Channels List | British Sports";
    const description2 = "Explore 20,000+ live UK and international IPTV channels: Sky Sports, TNT Sports, Premier League 4K, F1, UFC, Sky Cinema, and global networks in 4K UHD.";
    const keywords2 = dedupeKeywords([
      "UK IPTV channel list",
      "Sky Sports IPTV channels",
      "TNT Sports 4K IPTV",
      "Premier League channels list",
      "global IPTV directory",
      "British TV channels live",
      "4K sports IPTV list",
      "international IPTV channels"
    ]);
    const featuredCategories = [
      "UK Sports 4K (Sky Sports, TNT Sports, Premier League)",
      "Formula 1, MotoGP & Live Motorsport",
      "Boxing PPV, UFC & Combat Sports",
      "UK Entertainment, BBC, ITV & Sky Cinema",
      "European, US, Arabic & Global Live Networks",
      "100,000+ 4K Movies & Boxset VOD Library"
    ];
    return {
      pageKey: "channels",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: channelsImage,
      ogImageAlt: "British Sports IPTV 20,000+ Channel List",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "CollectionPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: channelsImage,
              width: 1200,
              height: 630
            },
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "Channel List", path: "/channel-list" }
          ]),
          {
            "@type": "ItemList",
            "@id": `${canonicalUrl2}#channellist`,
            name: "British Sports IPTV Global Channel Directory",
            description: description2,
            numberOfItems: 2e4,
            itemListElement: featuredCategories.map((name, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name
            }))
          }
        ]
      }
    };
  }
  if (pageKey === "devices") {
    const canonicalUrl2 = `${origin}/devices`;
    const title2 = "IPTV Setup Guides: Firestick, Smart TV & Apple TV | UK";
    const description2 = "Step-by-step setup guides for British Sports IPTV on Amazon Firestick, Samsung & LG Smart TV, Android TV, Apple TV 4K, iOS, and PC in under 3 minutes.";
    const keywords2 = dedupeKeywords([
      "IPTV Firestick setup guide",
      "Samsung Smart TV IPTV",
      "LG webOS IPTV setup",
      "TiviMate setup UK",
      "IPTV Smarters Pro guide",
      "Apple TV 4K IPTV",
      "Android TV box IPTV",
      "IBO Player setup"
    ]);
    return {
      pageKey: "devices",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: devicesImage,
      ogImageAlt: "British Sports IPTV Compatible Streaming Devices",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "WebPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: devicesImage,
              width: 1200,
              height: 630
            },
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "Devices & Setup", path: "/devices" }
          ]),
          {
            "@type": "HowTo",
            "@id": `${canonicalUrl2}#howto`,
            name: "How to Install British Sports IPTV on Firestick, Smart TV, and Android",
            description: description2,
            image: {
              "@type": "ImageObject",
              url: devicesImage,
              width: 1200,
              height: 630
            },
            totalTime: "PT3M",
            step: [
              {
                "@type": "HowToStep",
                position: 1,
                name: "Install an IPTV Player App",
                text: "Install TiviMate, IPTV Smarters Pro, or IBO Player Pro on your Firestick, Smart TV, Apple TV, or mobile device."
              },
              {
                "@type": "HowToStep",
                position: 2,
                name: "Request Your Credentials or Free 6-Hour Trial",
                text: "Order a subscription or start a free 6-hour trial via WhatsApp to receive your Xtream Codes login and M3U playlist link."
              },
              {
                "@type": "HowToStep",
                position: 3,
                name: "Sign In and Start Streaming in 4K",
                text: "Enter your Server URL, Username, and Password to load 20,000+ live channels, 7-day EPG, and 4K sports immediately."
              }
            ]
          }
        ]
      }
    };
  }
  if (pageKey === "guide") {
    const canonicalUrl2 = `${origin}/iptv-guide`;
    const title2 = "UK IPTV Guide: Buffer-Free 4K, EPG & Xtream Codes Setup";
    const description2 = "Master buffer-free 4K IPTV streaming in the UK: Xtream Codes vs M3U playlists, 7-day EPG setup, 60fps player settings, and bypassing peak ISP throttling.";
    const keywords2 = dedupeKeywords([
      "UK IPTV guide 2026",
      "Xtream Codes vs M3U",
      "stop IPTV buffering UK",
      "EPG TV guide setup",
      "UK ISP throttling IPTV",
      "4K 60fps IPTV settings",
      "TiviMate optimization guide",
      "anti-freeze IPTV UK"
    ]);
    return {
      pageKey: "guide",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "article",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: guideImage,
      ogImageAlt: "British Sports IPTV Streaming Optimization Guide",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "WebPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: guideImage,
              width: 1200,
              height: 630
            },
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "IPTV Guide", path: "/iptv-guide" }
          ]),
          {
            "@type": "TechArticle",
            "@id": `${canonicalUrl2}#article`,
            headline: "Complete UK IPTV Guide: Xtream Codes, 7-Day EPG & Zero-Buffering 4K Setup",
            description: description2,
            image: {
              "@type": "ImageObject",
              url: guideImage,
              width: 1200,
              height: 630
            },
            author: { "@id": `${origin}/#organization` },
            publisher: { "@id": `${origin}/#organization` },
            mainEntityOfPage: { "@id": canonicalUrl2 },
            inLanguage: htmlLang,
            keywords: keywords2
          }
        ]
      }
    };
  }
  if (pageKey === "free-trial") {
    const canonicalUrl2 = `${origin}/free-iptv-trial-uk`;
    const title2 = "Free IPTV Trial UK \u2013 6-Hour 4K Sports & TV Test Pass";
    const description2 = "Start a free 6-hour IPTV trial in the UK with no credit card. Test 20,000+ live UK channels, 4K Premier League, Sky Sports & VOD on Firestick and Smart TV.";
    const keywords2 = dedupeKeywords([
      "free IPTV trial UK",
      "IPTV free trial UK 2026",
      "6 hour IPTV trial UK",
      "free UK IPTV test line",
      "Firestick IPTV free trial UK",
      "4K Premier League IPTV trial",
      "Sky Sports IPTV trial",
      "no credit card IPTV trial",
      "best IPTV trial UK",
      "M3U free trial UK",
      "Xtream Codes test UK",
      "British Sports IPTV free trial"
    ]);
    return {
      pageKey: "free-trial",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: trialImage,
      ogImageAlt: "Free IPTV Trial UK \u2013 6-Hour 4K Sports & Live UK TV Test Pass",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "WebPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: trialImage,
              width: 1200,
              height: 630
            },
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "Free IPTV Trial UK", path: "/free-iptv-trial-uk" }
          ]),
          {
            "@type": "Service",
            "@id": `${canonicalUrl2}#service`,
            name: "Free 6-Hour UK IPTV Trial Pass",
            serviceType: "4K Live Sports & UK IPTV Free Trial",
            description: description2,
            image: trialImage,
            provider: { "@id": `${origin}/#organization` },
            areaServed: {
              "@type": "Country",
              name: "United Kingdom"
            },
            offers: {
              "@type": "Offer",
              name: "Free 6-Hour UK IPTV Trial (No Credit Card)",
              price: "0.00",
              priceCurrency: "GBP",
              availability: "https://schema.org/InStock",
              url: canonicalUrl2,
              description: "Full 6-hour UK IPTV trial with 20,000+ live channels, 4K Premier League & Sky Sports, 100,000+ VOD, and instant WhatsApp activation."
            }
          },
          {
            "@type": "HowTo",
            "@id": `${canonicalUrl2}#howto`,
            name: "How to Start Your Free IPTV Trial UK in Under 3 Minutes",
            description: "Activate a 6-hour free UK IPTV test line on Firestick, Samsung/LG Smart TV, Android TV, or Apple TV with zero credit card.",
            image: {
              "@type": "ImageObject",
              url: devicesImage,
              width: 1200,
              height: 630
            },
            totalTime: "PT3M",
            step: [
              {
                "@type": "HowToStep",
                position: 1,
                name: "Request Your Free 6-Hour UK Trial Pass",
                text: "Choose your streaming device and IPTV player app, then tap WhatsApp or Telegram to request your free test pass with no card required."
              },
              {
                "@type": "HowToStep",
                position: 2,
                name: "Receive Instant Xtream Codes & M3U Credentials",
                text: "Receive your Server URL, Username, Password, and M3U + EPG link within 2 to 3 minutes from British Sports IPTV support."
              },
              {
                "@type": "HowToStep",
                position: 3,
                name: "Watch Live 4K UK Sports & Movies Free for 6 Hours",
                text: "Sign in on TiviMate, IPTV Smarters Pro, or IBO Player and test live Premier League 4K, UK channels, and VOD for 6 full hours."
              }
            ]
          },
          buildFaqNode(canonicalUrl2, FREE_TRIAL_UK_FAQS)
        ]
      }
    };
  }
  if (pageKey === "faq") {
    const canonicalUrl2 = `${origin}/faq`;
    const title2 = "British Sports IPTV FAQ \u2013 Trials, 3pm Games & Support";
    const description2 = "Find answers on British Sports IPTV free 6-hour trials, Saturday 3pm Premier League matches, compatible devices, VPNs, payment options & 48h guarantee.";
    const keywords2 = dedupeKeywords([
      "British Sports IPTV FAQ",
      "UK IPTV questions",
      "3pm Premier League IPTV",
      "IPTV free trial FAQ",
      "do I need VPN for IPTV UK",
      "IPTV multi-connection",
      "British IPTV legal UK",
      "IPTV money back guarantee"
    ]);
    return {
      pageKey: "faq",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: defaultHeroImage,
      ogImageAlt: "British Sports IPTV Frequently Asked Questions",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "WebPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: defaultHeroImage,
              width: 1200,
              height: 630
            },
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" }
          ]),
          buildFaqNode(canonicalUrl2, FAQS)
        ]
      }
    };
  }
  if (pageKey === "contact") {
    const canonicalUrl2 = `${origin}/contact`;
    const title2 = "24/7 UK Support: WhatsApp & Telegram | British Sports";
    const description2 = `Get 24/7 British Sports IPTV support via WhatsApp (${CONTACT_INFO.whatsappNumber}), Telegram (@${CONTACT_INFO.telegramUsername}), or email for instant 6-hour trial activation and setup help.`;
    const keywords2 = dedupeKeywords([
      "British Sports IPTV contact",
      "UK IPTV WhatsApp support",
      "IPTV Telegram support",
      "instant IPTV activation UK",
      "24/7 IPTV customer service",
      "free 6 hour IPTV trial UK"
    ]);
    return {
      pageKey: "contact",
      title: title2,
      description: description2,
      keywords: keywords2,
      robots: indexRobots,
      canonicalUrl: canonicalUrl2,
      ogType: "website",
      ogLocale,
      ogLogo: logoUrl,
      ogImage: defaultHeroImage,
      ogImageAlt: "Contact British Sports IPTV 24/7 Support",
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: "image/jpeg",
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          organizationNode,
          websiteNode,
          {
            "@type": "ContactPage",
            "@id": canonicalUrl2,
            url: canonicalUrl2,
            name: title2,
            description: description2,
            isPartOf: { "@id": `${origin}/#website` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: defaultHeroImage,
              width: 1200,
              height: 630
            },
            mainEntity: { "@id": `${origin}/#organization` },
            breadcrumb: { "@id": `${canonicalUrl2}#breadcrumb` },
            inLanguage: htmlLang
          },
          buildBreadcrumbNode(origin, canonicalUrl2, [
            { name: "Home", path: "/" },
            { name: "Contact Support", path: "/contact" }
          ])
        ]
      }
    };
  }
  const canonicalUrl = `${origin}/`;
  const title = "British Sports IPTV \u2013 4K UK Live Sports & TV | Free Trial";
  const description = "Watch 20,000+ UK & global live sports channels, Premier League 4K 60fps, movies, and TV with instant activation and a free 6-hour trial on Firestick & TV.";
  const keywords = dedupeKeywords([
    "British Sports IPTV",
    "Best IPTV UK 2026",
    "Premier League 4K IPTV",
    "UK sports streaming",
    "4K IPTV UK",
    "Sky Sports IPTV",
    "TNT Sports IPTV",
    "IPTV free trial UK",
    "Firestick IPTV UK",
    "TiviMate UK",
    "IPTV Smarters UK",
    "anti-freeze IPTV"
  ]);
  const homeGraph = [
    organizationNode,
    websiteNode,
    {
      "@type": "WebPage",
      "@id": canonicalUrl,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { "@id": `${origin}/#website` },
      about: { "@id": `${origin}/#organization` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: defaultHeroImage,
        width: 1200,
        height: 630
      },
      breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      inLanguage: htmlLang
    },
    buildBreadcrumbNode(origin, canonicalUrl, [{ name: "Home", path: "/" }]),
    buildProductNode(origin, canonicalUrl, description),
    buildFaqNode(canonicalUrl, FAQS)
  ];
  if (posts.length > 0) {
    homeGraph.push({
      "@type": "Blog",
      "@id": `${origin}/blog#blog`,
      url: `${origin}/blog`,
      name: "British Sports IPTV Editorial Blog",
      image: posts[0]?.imageUrl || defaultHeroImage,
      publisher: { "@id": `${origin}/#organization` },
      blogPost: posts.slice(0, 6).map((post) => buildBlogPostingNode(origin, post, false))
    });
  }
  return {
    pageKey: "home",
    title,
    description,
    keywords,
    robots: indexRobots,
    canonicalUrl,
    ogType: "website",
    ogLocale,
    ogLogo: logoUrl,
    ogImage: defaultHeroImage,
    ogImageAlt: "British Sports IPTV 4K Live Sports & UK TV Streaming",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageType: "image/jpeg",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": homeGraph
    }
  };
}
function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function generateSitemapXml(originInput, posts) {
  const origin = normalizeOrigin(originInput);
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const latestBlogDate = posts[0]?.publishedAt ? new Date(posts[0].publishedAt).toISOString().slice(0, 10) : today;
  const staticRoutes = [
    {
      path: "/",
      lastmod: latestBlogDate,
      changefreq: "daily",
      priority: "1.0",
      images: [
        { url: `${origin}/og-british-sports.jpg`, title: "British Sports IPTV 4K Live Sports Stadium Broadcast" },
        { url: `${origin}/logo.png`, title: "British Sports IPTV Brand Logo" }
      ]
    },
    {
      path: "/free-iptv-trial-uk",
      lastmod: today,
      changefreq: "weekly",
      priority: "0.95",
      images: [
        { url: `${origin}/og/og-trial.jpg`, title: "Free IPTV Trial UK 6-Hour 4K Sports Test Pass" }
      ]
    },
    {
      path: "/pricing",
      lastmod: today,
      changefreq: "weekly",
      priority: "0.9",
      images: [
        { url: `${origin}/og/og-pricing.jpg`, title: "British Sports IPTV UK 4K Subscription Plans" }
      ]
    },
    {
      path: "/channel-list",
      lastmod: today,
      changefreq: "weekly",
      priority: "0.9",
      images: [
        { url: `${origin}/og/og-channels.jpg`, title: "20,000+ UK & Global IPTV Channel Directory" }
      ]
    },
    {
      path: "/devices",
      lastmod: today,
      changefreq: "monthly",
      priority: "0.8",
      images: [
        { url: `${origin}/og/og-devices.jpg`, title: "Firestick, Smart TV, Android & Apple TV IPTV Setup" }
      ]
    },
    {
      path: "/iptv-guide",
      lastmod: today,
      changefreq: "monthly",
      priority: "0.8",
      images: [
        { url: `${origin}/og/og-guide.jpg`, title: "UK IPTV Buffer-Free 4K & Xtream Codes Guide" }
      ]
    },
    {
      path: "/blog",
      lastmod: latestBlogDate,
      changefreq: "daily",
      priority: "0.9",
      images: posts[0]?.imageUrl ? [{ url: posts[0].imageUrl, title: posts[0].title }] : [{ url: `${origin}/og-british-sports.jpg`, title: "British Sports IPTV Editorial Blog" }]
    },
    { path: "/faq", lastmod: today, changefreq: "monthly", priority: "0.7" },
    { path: "/contact", lastmod: today, changefreq: "monthly", priority: "0.7" }
  ];
  const urlsXml = staticRoutes.map((route) => {
    const imgs = (route.images || []).map(
      (img) => `
    <image:image>
      <image:loc>${escapeXml(img.url)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`
    ).join("");
    return `  <url>
    <loc>${escapeXml(`${origin}${route.path}`)}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>${imgs}
  </url>`;
  });
  for (const post of posts) {
    const loc = `${origin}/blog/${encodeURIComponent(post.slug)}`;
    const lastmod = (() => {
      try {
        return new Date(post.publishedAt).toISOString().slice(0, 10);
      } catch {
        return today;
      }
    })();
    const imageBlock = post.imageUrl ? `
    <image:image>
      <image:loc>${escapeXml(post.imageUrl)}</image:loc>
      <image:title>${escapeXml(post.title)}</image:title>
      <image:caption>${escapeXml(post.imageAlt || post.title)}</image:caption>
    </image:image>` : "";
    urlsXml.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${imageBlock}
  </url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml.join("\n")}
</urlset>
`;
}
function generateRobotsTxt(originInput) {
  const origin = normalizeOrigin(originInput);
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`;
}
function generateRssXml(originInput, posts) {
  const origin = normalizeOrigin(originInput);
  const itemsXml = posts.slice(0, 30).map((post) => {
    const link = `${origin}/blog/${encodeURIComponent(post.slug)}`;
    const pubDate = (() => {
      try {
        return new Date(post.publishedAt).toUTCString();
      } catch {
        return (/* @__PURE__ */ new Date()).toUTCString();
      }
    })();
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.metaDescription || post.excerpt)}</description>
    </item>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>British Sports IPTV Blog \u2013 4K Matchday &amp; UK Streaming Guides</title>
    <link>${escapeXml(`${origin}/blog`)}</link>
    <description>Premier League, Formula 1, Champions League, Boxing, Rugby, and Cricket 4K streaming guides from British Sports IPTV.</description>
    <language>en-gb</language>
    <atom:link href="${escapeXml(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}
function escapeHtmlAttr(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeHtmlText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}
function injectSeoIntoHtml(html, seo) {
  const articleTagsHtml = seo.articleMeta ? [
    `<meta property="article:published_time" content="${escapeHtmlAttr(seo.articleMeta.publishedTime)}" />`,
    `<meta property="article:modified_time" content="${escapeHtmlAttr(seo.articleMeta.modifiedTime)}" />`,
    `<meta property="article:section" content="${escapeHtmlAttr(seo.articleMeta.section)}" />`,
    ...seo.articleMeta.tags.map(
      (tag) => `<meta property="article:tag" content="${escapeHtmlAttr(tag)}" />`
    )
  ].join("\n    ") : "";
  const schemaScriptHtml = seo.jsonLd ? `<script id="site-schema" type="application/ld+json">${escapeJsonLd(seo.jsonLd)}</script>` : "";
  const imageMetaTags = [
    `<meta property="og:logo" content="${escapeHtmlAttr(seo.ogLogo)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    ...seo.ogImageType ? [`<meta property="og:image:type" content="${escapeHtmlAttr(seo.ogImageType)}" />`] : [],
    ...seo.ogImageWidth ? [`<meta property="og:image:width" content="${seo.ogImageWidth}" />`] : [],
    ...seo.ogImageHeight ? [`<meta property="og:image:height" content="${seo.ogImageHeight}" />`] : [],
    `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`
  ].join("\n    ");
  const seoBlock = `<!-- SEO:START -->
    <title>${escapeHtmlText(seo.title)}</title>
    <meta name="description" content="${escapeHtmlAttr(seo.description)}" />
    <meta name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />
    <meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />
    <link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />
    <meta property="og:locale" content="${escapeHtmlAttr(seo.ogLocale)}" />
    <meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />
    <meta property="og:site_name" content="British Sports IPTV" />
    <meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />
    ${imageMetaTags}
    ${articleTagsHtml}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@RanafaisalSKP" />
    <meta name="twitter:creator" content="@RanafaisalSKP" />
    <meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />
    <meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />
    ${schemaScriptHtml}
    <!-- SEO:END -->`;
  if (html.includes("<!-- SEO:START -->") && html.includes("<!-- SEO:END -->")) {
    return html.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, seoBlock);
  }
  return html.replace("</head>", `    ${seoBlock}
  </head>`);
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path3.dirname(__filename);
function resolveRequestOrigin(req) {
  const configured = (process.env.APP_URL || "").trim();
  if (/^https?:\/\/[^/\s]+$/i.test(configured.replace(/\/+$/, ""))) {
    return normalizeOrigin(configured);
  }
  const host = req.get("host");
  if (host) {
    const protoHeader = (req.get("x-forwarded-proto") || req.protocol || "https").split(",")[0].trim();
    const proto = protoHeader === "http" || protoHeader === "https" ? protoHeader : "https";
    return normalizeOrigin(`${proto}://${host}`);
  }
  return normalizeOrigin(void 0);
}
async function startServer() {
  const app = express();
  const isProduction = process.env.NODE_ENV === "production";
  const PORT = Number(process.env.PORT || 3e3);
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "2mb" }));
  app.use("/api", (_req, res, next) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    next();
  });
  app.get("/robots.txt", (req, res) => {
    const origin = resolveRequestOrigin(req);
    res.status(200).setHeader("Cache-Control", "public, max-age=3600").type("text/plain; charset=utf-8").send(generateRobotsTxt(origin));
  });
  app.get("/sitemap.xml", (req, res) => {
    const origin = resolveRequestOrigin(req);
    const { posts } = getBlogDashboard();
    res.status(200).setHeader("Cache-Control", "public, max-age=600").type("application/xml; charset=utf-8").send(generateSitemapXml(origin, posts));
  });
  app.get("/rss.xml", (req, res) => {
    const origin = resolveRequestOrigin(req);
    const { posts } = getBlogDashboard();
    res.status(200).setHeader("Cache-Control", "public, max-age=600").type("application/rss+xml; charset=utf-8").send(generateRssXml(origin, posts));
  });
  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "british-sports-iptv",
      environment: isProduction ? "production" : "development",
      uptimeSeconds: Math.floor(process.uptime())
    });
  });
  app.get("/api/admin/status", (req, res) => {
    const status = getAdminAuthStatus();
    const token = extractBearerToken(req);
    const authenticated = verifyAdminToken(token) !== null;
    res.status(200).json({
      configured: status.configured,
      source: status.source,
      authenticated
    });
  });
  app.post("/api/admin/setup", (req, res) => {
    const passcode = typeof req.body?.passcode === "string" ? req.body.passcode : "";
    const result = claimInitialAdminPasscode(passcode);
    if (!result.ok || !result.token) {
      res.status(400).json({ error: result.error || "Unable to set up admin password." });
      return;
    }
    res.status(200).json({
      authenticated: true,
      token: result.token,
      dashboard: getBlogDashboard()
    });
  });
  app.post("/api/admin/login", (req, res) => {
    const clientIp = req.ip || "unknown";
    const rate = checkLoginRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many failed login attempts. Please try again in ${rate.retryAfterSec || 60} seconds.`
      });
      return;
    }
    const status = getAdminAuthStatus();
    if (!status.configured) {
      res.status(400).json({
        error: "Admin password has not been set yet. Complete the first-time setup form."
      });
      return;
    }
    const passcode = typeof req.body?.passcode === "string" ? req.body.passcode : "";
    if (!verifyAdminPasscode(passcode)) {
      recordFailedLogin(clientIp);
      res.status(401).json({ error: "Incorrect admin password." });
      return;
    }
    clearFailedLogins(clientIp);
    const token = issueAdminToken();
    res.status(200).json({
      authenticated: true,
      token,
      dashboard: getBlogDashboard()
    });
  });
  app.post("/api/admin/logout", (req, res) => {
    const token = extractBearerToken(req);
    revokeAdminToken(token);
    res.status(200).json({ authenticated: false });
  });
  app.get("/api/admin/dashboard", requireAdminAuth, (_req, res) => {
    res.status(200).json(getBlogDashboard());
  });
  app.get("/api/blogs", (_req, res) => {
    const dashboard = getBlogDashboard();
    res.status(200).json({ posts: dashboard.posts });
  });
  app.get("/api/blogs/:slug", (req, res) => {
    const post = getBlogBySlug(req.params.slug);
    if (!post) {
      res.status(404).json({ error: "Blog article not found" });
      return;
    }
    res.status(200).json({ post });
  });
  app.delete("/api/blogs/:id", requireAdminAuth, (req, res) => {
    const deleted = deleteBlogById(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Blog article not found" });
      return;
    }
    res.status(200).json({ deleted: true, dashboard: getBlogDashboard() });
  });
  app.post("/api/blogs/upload-keywords", requireAdminAuth, async (req, res) => {
    try {
      const filename = typeof req.body?.filename === "string" ? req.body.filename : "keywords.txt";
      const content = typeof req.body?.content === "string" ? req.body.content : "";
      const maxTopics = Number(req.body?.maxTopics) || 8;
      const autoPublishCount = Math.min(Math.max(0, Number(req.body?.autoPublishCount) || 0), 3);
      if (!content.trim()) {
        res.status(400).json({ error: "Please upload a keyword file or paste at least one keyword." });
        return;
      }
      const result = await analyzeUploadedKeywords(filename, content, maxTopics);
      let autoPublished = [];
      let autoPublishErrors = [];
      if (autoPublishCount > 0) {
        const batchRes = await runAutoPublishBatch(autoPublishCount, true);
        autoPublished = batchRes.published;
        autoPublishErrors = batchRes.errors;
      }
      res.status(200).json({
        ...result,
        autoPublished,
        autoPublishErrors,
        dashboard: getBlogDashboard()
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to analyze uploaded keywords";
      console.error("Upload keywords error:", err);
      res.status(500).json({ error: message });
    }
  });
  app.post("/api/blogs/publish-topic", requireAdminAuth, async (req, res) => {
    try {
      const body = req.body || {};
      const post = await generateAndPublishArticle({
        topicId: typeof body.topicId === "string" ? body.topicId : void 0,
        title: typeof body.title === "string" ? body.title : void 0,
        targetKeyword: typeof body.targetKeyword === "string" ? body.targetKeyword : void 0,
        secondaryKeywords: Array.isArray(body.secondaryKeywords) ? body.secondaryKeywords : void 0,
        category: typeof body.category === "string" ? body.category : void 0,
        angle: typeof body.angle === "string" ? body.angle : void 0,
        imageSearchQuery: typeof body.imageSearchQuery === "string" ? body.imageSearchQuery : void 0,
        sourceType: body.sourceType === "keyword-file" ? "keyword-file" : body.sourceType === "auto-pilot" ? "auto-pilot" : void 0
      });
      res.status(200).json({
        post,
        dashboard: getBlogDashboard()
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate and publish blog post";
      console.error("Publish topic error:", err);
      res.status(500).json({ error: message });
    }
  });
  app.post("/api/blogs/auto-publish", requireAdminAuth, async (req, res) => {
    try {
      const count = Math.min(Math.max(1, Number(req.body?.count) || 1), 3);
      const useKeywordQueue = req.body?.useKeywordQueue !== false;
      const result = await runAutoPublishBatch(count, useKeywordQueue);
      if (result.published.length === 0 && result.errors.length > 0) {
        res.status(500).json({
          error: result.errors[0],
          ...result,
          dashboard: getBlogDashboard()
        });
        return;
      }
      res.status(200).json({
        ...result,
        dashboard: getBlogDashboard()
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Auto-publish batch failed";
      console.error("Auto-publish error:", err);
      res.status(500).json({ error: message });
    }
  });
  app.post("/api/blogs/scheduler", requireAdminAuth, (req, res) => {
    const enabled = Boolean(req.body?.enabled);
    const intervalMinutes = Number(req.body?.intervalMinutes) || 60;
    const scheduler = updateAutoBlogScheduler(enabled, intervalMinutes);
    res.status(200).json({
      scheduler,
      dashboard: getBlogDashboard()
    });
  });
  app.delete("/api/blogs/queue/:topicId", requireAdminAuth, (req, res) => {
    const deleted = deleteQueuedTopic(req.params.topicId);
    res.status(200).json({
      deleted,
      dashboard: getBlogDashboard()
    });
  });
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const entryDir = process.argv[1] ? path3.dirname(path3.resolve(process.argv[1])) : null;
    const candidateDistDirs = Array.from(
      /* @__PURE__ */ new Set([
        path3.resolve(__dirname, "dist"),
        ...entryDir ? [path3.resolve(entryDir, "dist")] : [],
        path3.resolve(process.cwd(), "dist"),
        path3.resolve(__dirname, "frontend-dist"),
        ...entryDir ? [path3.resolve(entryDir, "frontend-dist")] : [],
        path3.resolve(process.cwd(), "frontend-dist")
      ])
    );
    const distDir = candidateDistDirs.find((dir) => fs3.existsSync(path3.join(dir, "index.html"))) || candidateDistDirs[0];
    const indexHtmlPath = path3.join(distDir, "index.html");
    if (fs3.existsSync(indexHtmlPath)) {
      console.log(`Serving compiled frontend from ${distDir}`);
    } else {
      console.error(
        `Compiled frontend (dist/index.html) not found. Checked: ${candidateDistDirs.join(", ")}. Run "npm run build".`
      );
    }
    app.use(
      "/assets",
      express.static(path3.join(distDir, "assets"), {
        maxAge: "30d",
        immutable: true
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: "1d"
      })
    );
    let cachedIndexTemplate = null;
    const readIndexTemplate = () => {
      if (!fs3.existsSync(indexHtmlPath)) return null;
      const stat = fs3.statSync(indexHtmlPath);
      if (!cachedIndexTemplate || cachedIndexTemplate.mtimeMs !== stat.mtimeMs) {
        cachedIndexTemplate = {
          mtimeMs: stat.mtimeMs,
          html: fs3.readFileSync(indexHtmlPath, "utf-8")
        };
      }
      return cachedIndexTemplate.html;
    };
    app.get("*", (req, res) => {
      const reqPath = req.path || "/";
      if (/\.(js|mjs|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|json|xml|txt|webmanifest)$/i.test(reqPath)) {
        res.status(404).type("text/plain").send("Not Found");
        return;
      }
      const templateHtml = readIndexTemplate();
      if (!templateHtml) {
        res.status(500).type("text/plain").send("Compiled frontend (dist/index.html) not found. Run npm run build.");
        return;
      }
      const origin = resolveRequestOrigin(req);
      const { posts } = getBlogDashboard();
      const seo = resolveSeoMetadata({
        origin,
        pathname: reqPath,
        posts
      });
      if (seo.pageKey === "admin") {
        res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
      }
      const hydratedHtml = injectSeoIntoHtml(templateHtml, seo);
      res.status(200).type("text/html; charset=utf-8").send(hydratedHtml);
    });
  }
  const httpServer = http.createServer(app);
  httpServer.listen(PORT, "0.0.0.0", () => {
    syncSchedulerTimer();
    console.log(
      `British Sports IPTV server listening on http://0.0.0.0:${PORT} (${isProduction ? "production" : "development"})`
    );
  });
}
startServer().catch((error) => {
  console.error("Server initialization failed:", error);
  process.exit(1);
});
