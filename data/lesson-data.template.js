/* Copy this structure into lesson-data.js after obtaining usage rights. */
window.LESSON_DATA = {
  media: {
    audio: "assets/audio/a-modo-tuo.mp3",
    cover: "assets/images/a-modo-tuo-cover.png",
    coverAlt: "Descrizione accessibile della copertina"
  },
  fillStanzas: [
    [
      ["Testo prima dello spazio ", { answer: "risposta" }, " testo dopo lo spazio"],
      ["Una riga senza spazi"]
    ]
  ],
  readingStanzas: [
    [
      { it: "Prima riga in italiano", zh: "第一行中文翻译", time: 0.0 },
      { it: "Seconda riga in italiano", zh: "第二行中文翻译", time: 4.2 }
    ]
  ],
  vocabulary: [
    {
      term: "parola o espressione",
      meaning: "中文解释",
      example: "Esempio originale in italiano.",
      exampleZh: "原创例句的中文翻译。",
      note: "可选补充说明",
      extra: false
    }
  ]
};
