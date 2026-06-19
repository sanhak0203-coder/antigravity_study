/**
 * players-dict.js
 * Korean-to-English name mapping dictionary and offline mock data for soccer stars (Demo Mode)
 */

const PLAYERS_DICT = {
  // Korean to English name mapping
  nameMap: {
    // Korean Stars
    "손흥민": "Heung-Min Son",
    "김민재": "Min-Jae Kim",
    "이강인": "Kang-In Lee",
    "황희찬": "Hee-Chan Hwang",
    "조규성": "Gue-Sung Cho",
    "황인범": "In-Beom Hwang",
    "이재성": "Jae-Sung Lee",
    "설영우": "Young-Woo Seol",
    "백승호": "Seung-Ho Paik",
    "오현규": "Hyeon-Gyu Oh",
    "양현준": "Hyun-Jun Yang",
    "배준호": "Jun-Ho Bae",
    "홍현석": "Hyun-Seok Hong",
    "김지수": "Ji-Soo Kim",
    "황의조": "Ui-Jo Hwang",
    
    // Global Legends & Superstars
    "메시": "Lionel Messi",
    "리오넬 메시": "Lionel Messi",
    "호날두": "Cristiano Ronaldo",
    "크리스티아누 호날두": "Cristiano Ronaldo",
    "홀란드": "Erling Haaland",
    "엘링 홀란드": "Erling Haaland",
    "음바페": "Kylian Mbappe",
    "킬리안 음바페": "Kylian Mbappe",
    "살라": "Mohamed Salah",
    "모하메드 살라": "Mohamed Salah",
    "덕배": "Kevin De Bruyne",
    "케빈 더 브라위너": "Kevin De Bruyne",
    "더브라위너": "Kevin De Bruyne",
    "벨링엄": "Jude Bellingham",
    "주드 벨링엄": "Jude Bellingham",
    "비니시우스": "Vinicius Junior",
    "레반도프스키": "Robert Lewandowski",
    "로베르트 레반도프스키": "Robert Lewandowski",
    "케인": "Harry Kane",
    "해리 케인": "Harry Kane",
    "네이마르": "Neymar",
    "모드리치": "Luka Modric",
    "루카 모드리치": "Luka Modric",
    "크로스": "Toni Kroos",
    "토니 크로스": "Toni Kroos",
    "포든": "Phil Foden",
    "사카": "Bukayo Saka",
    "로드리": "Rodri",
    "반다이크": "Virgil van Dijk",
    "그리즈만": "Antoine Griezmann",
    "뮐러": "Thomas Muller",
    "무시아라": "Jamal Musiala",
    "외데고르": "Martin Odegaard",
    "라이스": "Declan Rice",
    "알리송": "Alisson",
    "에데르송": "Ederson",
    "디아스": "Ruben Dias",
    "베르나르두 실바": "Bernardo Silva",
    "브루노 페르난데스": "Bruno Fernandes",
    "래시포드": "Marcus Rashford",
    "지루": "Olivier Giroud",
    "디발라": "Paulo Dybala",
    "루카쿠": "Romelu Lukaku",
    "오시멘": "Victor Osimhen",
    "크바라츠헬리아": "Khvicha Kvaratskhelia",
    "페드리": "Pedri",
    "가비": "Gavi",
    "발베르데": "Federico Valverde",
    "추아메니": "Aurelien Tchouameni",
    "카마빙가": "Eduardo Camavinga",
    "뤼디거": "Antonio Rudiger",
    "테어 슈테겐": "Marc-Andre ter Stegen",
    "수아레스": "Luis Suarez",
    "하베르츠": "Kai Havertz",
    "마르티넬리": "Gabriel Martinelli",
    "살리바": "William Saliba",
    "알바레스": "Julian Alvarez",
    "엔조 페르난데스": "Enzo Fernandez",
    "맥 알리스터": "Alexis Mac Allister"
  },

  // Mock database for Demo Mode
  demoPlayers: {
    // Son Heung-min (ID: 186)
    186: {
      player: {
        id: 186,
        name: "H. Son",
        firstname: "Heung-Min",
        lastname: "Son",
        age: 31,
        birth: {
          date: "1992-07-08",
          place: "Chuncheon",
          country: "Korea Republic"
        },
        nationality: "South Korea",
        height: "183 cm",
        weight: "77 kg",
        photo: "https://media.api-sports.io/football/players/186.png"
      },
      seasons: {
        2023: [
          {
            team: { id: 47, name: "Tottenham", logo: "https://media.api-sports.io/football/teams/47.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2023 },
            games: { appearances: 35, minutes: 2939, position: "Attacker", rating: "7.3" },
            goals: { total: 17, assists: 10 },
            cards: { yellow: 4, red: 0 }
          }
        ],
        2022: [
          {
            team: { id: 47, name: "Tottenham", logo: "https://media.api-sports.io/football/teams/47.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2022 },
            games: { appearances: 36, minutes: 2900, position: "Attacker", rating: "7.1" },
            goals: { total: 10, assists: 6 },
            cards: { yellow: 2, red: 0 }
          }
        ],
        2021: [
          {
            team: { id: 47, name: "Tottenham", logo: "https://media.api-sports.io/football/teams/47.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2021 },
            games: { appearances: 35, minutes: 3021, position: "Attacker", rating: "7.69" },
            goals: { total: 23, assists: 9 },
            cards: { yellow: 2, red: 0 }
          }
        ],
        2020: [
          {
            team: { id: 47, name: "Tottenham", logo: "https://media.api-sports.io/football/teams/47.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2020 },
            games: { appearances: 37, minutes: 3121, position: "Attacker", rating: "7.4" },
            goals: { total: 17, assists: 10 },
            cards: { yellow: 0, red: 0 }
          }
        ]
      }
    },

    // Lionel Messi (ID: 154)
    154: {
      player: {
        id: 154,
        name: "L. Messi",
        firstname: "Lionel Andres",
        lastname: "Messi Cuccittini",
        age: 36,
        birth: {
          date: "1987-06-24",
          place: "Rosario",
          country: "Argentina"
        },
        nationality: "Argentina",
        height: "170 cm",
        weight: "72 kg",
        photo: "https://media.api-sports.io/football/players/154.png"
      },
      seasons: {
        2023: [
          {
            team: { id: 9568, name: "Inter Miami", logo: "https://media.api-sports.io/football/teams/9568.png" },
            league: { id: 253, name: "Major League Soccer", country: "USA", logo: "https://media.api-sports.io/football/leagues/253.png", flag: "https://media.api-sports.io/flags/us.svg", season: 2023 },
            games: { appearances: 6, minutes: 372, position: "Attacker", rating: "7.8" },
            goals: { total: 1, assists: 2 },
            cards: { yellow: 0, red: 0 }
          }
        ],
        2022: [
          {
            team: { id: 85, name: "Paris Saint Germain", logo: "https://media.api-sports.io/football/teams/85.png" },
            league: { id: 61, name: "Ligue 1", country: "France", logo: "https://media.api-sports.io/football/leagues/61.png", flag: "https://media.api-sports.io/flags/fr.svg", season: 2022 },
            games: { appearances: 32, minutes: 2837, position: "Attacker", rating: "8.28" },
            goals: { total: 16, assists: 16 },
            cards: { yellow: 0, red: 0 }
          }
        ],
        2021: [
          {
            team: { id: 85, name: "Paris Saint Germain", logo: "https://media.api-sports.io/football/teams/85.png" },
            league: { id: 61, name: "Ligue 1", country: "France", logo: "https://media.api-sports.io/football/leagues/61.png", flag: "https://media.api-sports.io/flags/fr.svg", season: 2021 },
            games: { appearances: 26, minutes: 2154, position: "Attacker", rating: "7.77" },
            goals: { total: 6, assists: 14 },
            cards: { yellow: 0, red: 0 }
          }
        ],
        2020: [
          {
            team: { id: 529, name: "Barcelona", logo: "https://media.api-sports.io/football/teams/529.png" },
            league: { id: 140, name: "La Liga", country: "Spain", logo: "https://media.api-sports.io/football/leagues/140.png", flag: "https://media.api-sports.io/flags/es.svg", season: 2020 },
            games: { appearances: 35, minutes: 3022, position: "Attacker", rating: "8.52" },
            goals: { total: 30, assists: 9 },
            cards: { yellow: 4, red: 0 }
          }
        ],
        2018: [
          {
            team: { id: 529, name: "Barcelona", logo: "https://media.api-sports.io/football/teams/529.png" },
            league: { id: 140, name: "La Liga", country: "Spain", logo: "https://media.api-sports.io/football/leagues/140.png", flag: "https://media.api-sports.io/flags/es.svg", season: 2018 },
            games: { appearances: 34, minutes: 2710, position: "Attacker", rating: "8.8" },
            goals: { total: 36, assists: 13 },
            cards: { yellow: 3, red: 0 }
          }
        ],
        2011: [
          {
            team: { id: 529, name: "Barcelona", logo: "https://media.api-sports.io/football/teams/529.png" },
            league: { id: 140, name: "La Liga", country: "Spain", logo: "https://media.api-sports.io/football/leagues/140.png", flag: "https://media.api-sports.io/flags/es.svg", season: 2011 },
            games: { appearances: 37, minutes: 3270, position: "Attacker", rating: "9.2" },
            goals: { total: 50, assists: 16 },
            cards: { yellow: 6, red: 0 }
          }
        ]
      }
    },

    // Cristiano Ronaldo (ID: 874)
    874: {
      player: {
        id: 874,
        name: "Cristiano Ronaldo",
        firstname: "Cristiano Ronaldo",
        lastname: "dos Santos Aveiro",
        age: 39,
        birth: {
          date: "1985-02-05",
          place: "Funchal",
          country: "Portugal"
        },
        nationality: "Portugal",
        height: "187 cm",
        weight: "83 kg",
        photo: "https://media.api-sports.io/football/players/874.png"
      },
      seasons: {
        2023: [
          {
            team: { id: 2939, name: "Al Nassr", logo: "https://media.api-sports.io/football/teams/2939.png" },
            league: { id: 307, name: "Pro League", country: "Saudi-Arabia", logo: "https://media.api-sports.io/football/leagues/307.png", flag: "https://media.api-sports.io/flags/sa.svg", season: 2023 },
            games: { appearances: 31, minutes: 2680, position: "Attacker", rating: "7.7" },
            goals: { total: 35, assists: 11 },
            cards: { yellow: 2, red: 1 }
          }
        ],
        2022: [
          {
            team: { id: 33, name: "Manchester United", logo: "https://media.api-sports.io/football/teams/33.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2022 },
            games: { appearances: 10, minutes: 520, position: "Attacker", rating: "6.7" },
            goals: { total: 1, assists: 0 },
            cards: { yellow: 2, red: 0 }
          }
        ],
        2021: [
          {
            team: { id: 33, name: "Manchester United", logo: "https://media.api-sports.io/football/teams/33.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2021 },
            games: { appearances: 30, minutes: 2459, position: "Attacker", rating: "7.3" },
            goals: { total: 18, assists: 3 },
            cards: { yellow: 8, red: 0 }
          }
        ],
        2020: [
          {
            team: { id: 496, name: "Juventus", logo: "https://media.api-sports.io/football/teams/496.png" },
            league: { id: 135, name: "Serie A", country: "Italy", logo: "https://media.api-sports.io/football/leagues/135.png", flag: "https://media.api-sports.io/flags/it.svg", season: 2020 },
            games: { appearances: 33, minutes: 2803, position: "Attacker", rating: "7.7" },
            goals: { total: 29, assists: 3 },
            cards: { yellow: 3, red: 0 }
          }
        ],
        2014: [
          {
            team: { id: 541, name: "Real Madrid", logo: "https://media.api-sports.io/football/teams/541.png" },
            league: { id: 140, name: "La Liga", country: "Spain", logo: "https://media.api-sports.io/football/leagues/140.png", flag: "https://media.api-sports.io/flags/es.svg", season: 2014 },
            games: { appearances: 35, minutes: 3100, position: "Attacker", rating: "8.8" },
            goals: { total: 48, assists: 16 },
            cards: { yellow: 5, red: 1 }
          }
        ]
      }
    },

    // Erling Haaland (ID: 1100)
    1100: {
      player: {
        id: 1100,
        name: "E. Haaland",
        firstname: "Erling Braut",
        lastname: "Haaland",
        age: 23,
        birth: {
          date: "2000-07-21",
          place: "Leeds",
          country: "England"
        },
        nationality: "Norway",
        height: "194 cm",
        weight: "88 kg",
        photo: "https://media.api-sports.io/football/players/1100.png"
      },
      seasons: {
        2023: [
          {
            team: { id: 50, name: "Manchester City", logo: "https://media.api-sports.io/football/teams/50.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2023 },
            games: { appearances: 31, minutes: 2558, position: "Attacker", rating: "7.4" },
            goals: { total: 27, assists: 5 },
            cards: { yellow: 1, red: 0 }
          }
        ],
        2022: [
          {
            team: { id: 50, name: "Manchester City", logo: "https://media.api-sports.io/football/teams/50.png" },
            league: { id: 39, name: "Premier League", country: "England", logo: "https://media.api-sports.io/football/leagues/39.png", flag: "https://media.api-sports.io/flags/gb.svg", season: 2022 },
            games: { appearances: 35, minutes: 2776, position: "Attacker", rating: "7.8" },
            goals: { total: 36, assists: 8 },
            cards: { yellow: 5, red: 0 }
          }
        ],
        2021: [
          {
            team: { id: 165, name: "Borussia Dortmund", logo: "https://media.api-sports.io/football/teams/165.png" },
            league: { id: 78, name: "Bundesliga", country: "Germany", logo: "https://media.api-sports.io/football/leagues/78.png", flag: "https://media.api-sports.io/flags/de.svg", season: 2021 },
            games: { appearances: 24, minutes: 1914, position: "Attacker", rating: "7.6" },
            goals: { total: 22, assists: 7 },
            cards: { yellow: 3, red: 0 }
          }
        ]
      }
    },

    // Kylian Mbappe (ID: 278)
    278: {
      player: {
        id: 278,
        name: "K. Mbappé",
        firstname: "Kylian",
        lastname: "Mbappé Lottin",
        age: 25,
        birth: {
          date: "1998-12-20",
          place: "Paris",
          country: "France"
        },
        nationality: "France",
        height: "178 cm",
        weight: "73 kg",
        photo: "https://media.api-sports.io/football/players/278.png"
      },
      seasons: {
        2023: [
          {
            team: { id: 85, name: "Paris Saint Germain", logo: "https://media.api-sports.io/football/teams/85.png" },
            league: { id: 61, name: "Ligue 1", country: "France", logo: "https://media.api-sports.io/football/leagues/61.png", flag: "https://media.api-sports.io/flags/fr.svg", season: 2023 },
            games: { appearances: 29, minutes: 2154, position: "Attacker", rating: "7.9" },
            goals: { total: 27, assists: 7 },
            cards: { yellow: 4, red: 0 }
          }
        ],
        2022: [
          {
            team: { id: 85, name: "Paris Saint Germain", logo: "https://media.api-sports.io/football/teams/85.png" },
            league: { id: 61, name: "Ligue 1", country: "France", logo: "https://media.api-sports.io/football/leagues/61.png", flag: "https://media.api-sports.io/flags/fr.svg", season: 2022 },
            games: { appearances: 34, minutes: 2822, position: "Attacker", rating: "7.8" },
            goals: { total: 29, assists: 5 },
            cards: { yellow: 6, red: 0 }
          }
        ],
        2021: [
          {
            team: { id: 85, name: "Paris Saint Germain", logo: "https://media.api-sports.io/football/teams/85.png" },
            league: { id: 61, name: "Ligue 1", country: "France", logo: "https://media.api-sports.io/football/leagues/61.png", flag: "https://media.api-sports.io/flags/fr.svg", season: 2021 },
            games: { appearances: 35, minutes: 3032, position: "Attacker", rating: "8.0" },
            goals: { total: 28, assists: 17 },
            cards: { yellow: 10, red: 0 }
          }
        ]
      }
    }
  }
};

// For direct browser inclusion, we attach it to the window object.
if (typeof window !== "undefined") {
  window.PLAYERS_DICT = PLAYERS_DICT;
}
