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

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path3.dirname(__filename);
async function startServer() {
  const app = express();
  const isProduction = process.env.NODE_ENV === "production";
  const PORT = Number(process.env.PORT || 3e3);
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "2mb" }));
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
    app.get("*", (req, res) => {
      const reqPath = req.path || "/";
      if (/\.(js|mjs|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|json|xml|txt)$/i.test(reqPath)) {
        res.status(404).type("text/plain").send("Not Found");
        return;
      }
      if (!fs3.existsSync(indexHtmlPath)) {
        res.status(500).type("text/plain").send("Compiled frontend (dist/index.html) not found. Run npm run build.");
        return;
      }
      res.sendFile(indexHtmlPath);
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
