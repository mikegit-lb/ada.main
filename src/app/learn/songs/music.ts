export const songs = [
  {
    "id": "shoes",
    "icon": "☀️",
    "title": "Sunshine Shoes",
    "label": "Güneşli ayakkabılar",
    "topic": "Colours · Renkler",
    "lines": [
      {
        "line": "My shoes are yellow.",
        "tr": "Ayakkabılarım sarı.",
        "times": [
          0,
          0.23,
          0.74,
          0.93
        ]
      },
      {
        "line": "My hat is blue.",
        "tr": "Şapkam mavi.",
        "times": [
          0,
          0.23,
          0.61,
          0.77
        ]
      },
      {
        "line": "I jump in puddles.",
        "tr": "Su birikintilerinde zıplarım.",
        "times": [
          0,
          0.2,
          0.59,
          0.76
        ]
      },
      {
        "line": "Come jump with me, too!",
        "tr": "Gel, sen de benimle zıpla!",
        "times": [
          0,
          0.32,
          0.71,
          0.92,
          1.85
        ]
      },
      {
        "line": "Yellow and blue,",
        "tr": "Sarı ve mavi,",
        "times": [
          0,
          0.49,
          0.7
        ]
      },
      {
        "line": "One shoe, two!",
        "tr": "Bir ayakkabı, iki!",
        "times": [
          0,
          0.32,
          1.33
        ]
      },
      {
        "line": "I jump in puddles.",
        "tr": "Su birikintilerinde zıplarım.",
        "times": [
          0,
          0.2,
          0.59,
          0.76
        ]
      },
      {
        "line": "Come jump with me, too!",
        "tr": "Gel, sen de benimle zıpla!",
        "times": [
          0,
          0.32,
          0.71,
          0.92,
          1.85
        ]
      }
    ]
  },
  {
    "id": "robot",
    "icon": "🤖",
    "title": "Little Robot",
    "label": "Küçük robot",
    "topic": "Actions · Hareketler",
    "lines": [
      {
        "line": "I am a robot.",
        "tr": "Ben bir robotum.",
        "times": [
          0,
          0.17,
          0.36,
          0.49
        ]
      },
      {
        "line": "I turn around.",
        "tr": "Kendi etrafımda dönerim.",
        "times": [
          0,
          0.17,
          0.59
        ]
      },
      {
        "line": "I lift my arms up.",
        "tr": "Kollarımı kaldırırım.",
        "times": [
          0,
          0.14,
          0.5,
          0.81,
          1.25
        ]
      },
      {
        "line": "I touch the ground.",
        "tr": "Yere dokunurum.",
        "times": [
          0,
          0.17,
          0.59,
          0.74
        ]
      },
      {
        "line": "Beep, beep, here I go!",
        "tr": "Bip bip, işte gidiyorum!",
        "times": [
          0,
          0.63,
          1.3,
          1.66,
          1.81
        ]
      },
      {
        "line": "Fast, fast, now slow.",
        "tr": "Hızlı, hızlı, şimdi yavaş.",
        "times": [
          0,
          0.71,
          1.4,
          1.77
        ]
      },
      {
        "line": "I am a robot.",
        "tr": "Ben bir robotum.",
        "times": [
          0,
          0.17,
          0.36,
          0.49
        ]
      },
      {
        "line": "Watch my lights glow!",
        "tr": "Işıklarımın parlayışını izle!",
        "times": [
          0,
          0.39,
          0.65,
          1.14
        ]
      }
    ]
  }
];

export function cue(seconds: number, song: typeof songs[number]) {
  const row = Math.floor((seconds - 1.5) / 3);
  const offset = seconds - 1.5 - row * 3;
  const word = song.lines[row]?.times.filter(time => time <= offset + 0.001).length ?? 0;
  return { row, word: word - 1 };
}
