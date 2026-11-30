(function () {
  "use strict";

  var data = window.LESSON_DATA;
  var screens = Array.from(document.querySelectorAll(".screen"));
  var audio1 = document.getElementById("audio1");
  var audio3 = document.getElementById("audio3");
  var firstPart3Visit = true;
  var translationsVisible = true;
  var readingRows = [];
  var timedRows = [];

  function normalize(value) {
    return value.trim().toLocaleLowerCase("it-IT");
  }

  function setMedia() {
    [audio1, audio3].forEach(function (audio) {
      audio.src = data.media.audio || "";
      var message = audio.parentElement.querySelector(".audio-message");
      if (!data.media.audio) message.textContent = "Audio non ancora inserito. 音频尚未导入。";
      audio.addEventListener("error", function () {
        message.textContent = "Non è stato possibile caricare l'audio. 音频加载失败，请检查素材路径。";
      });
      audio.addEventListener("loadedmetadata", function () { message.textContent = ""; });
    });
    if (data.media.cover) {
      var image = document.getElementById("cover-image");
      image.src = data.media.cover;
      image.alt = data.media.coverAlt || image.alt;
      image.hidden = false;
      document.getElementById("cover-placeholder").hidden = true;
      document.getElementById("cover-caption").textContent = "Copertina del singolo «A modo tuo» – Elisa.";
    }
  }

  function renderFillLyrics() {
    var host = document.getElementById("fill-lyrics");
    var blankNumber = 0;
    data.fillStanzas.forEach(function (stanza) {
      var stanzaNode = document.createElement("div");
      stanzaNode.className = "stanza";
      stanza.forEach(function (line) {
        var lineNode = document.createElement("div");
        lineNode.className = "lyric-line";
        line.forEach(function (piece) {
          if (typeof piece === "string") {
            lineNode.appendChild(document.createTextNode(piece));
            return;
          }
          blankNumber += 1;
          var wrap = document.createElement("span");
          wrap.className = "blank-wrap";
          var input = document.createElement("input");
          input.className = "lyric-input";
          input.type = "text";
          input.autocomplete = "off";
          input.autocapitalize = "none";
          input.spellcheck = false;
          input.dataset.answer = piece.answer;
          input.setAttribute("aria-label", "Parola mancante " + blankNumber);
          wrap.appendChild(input);
          lineNode.appendChild(wrap);
        });
        stanzaNode.appendChild(lineNode);
      });
      host.appendChild(stanzaNode);
    });
  }

  function renderVocabulary() {
    var host = document.getElementById("vocab-list");
    data.vocabulary.forEach(function (item, index) {
      var card = document.createElement("details");
      card.className = "vocab-card";
      var summary = document.createElement("summary");
      summary.textContent = (index + 1) + ". " + item.term;
      if (item.extra) {
        var badge = document.createElement("span");
        badge.className = "extra";
        badge.textContent = "Espressione extra";
        summary.appendChild(badge);
      }
      var body = document.createElement("div");
      body.className = "vocab-body";
      var meaning = document.createElement("p");
      meaning.className = "meaning";
      meaning.textContent = item.meaning;
      var example = document.createElement("p");
      example.className = "example";
      example.lang = "it";
      example.textContent = item.example;
      var exampleZh = document.createElement("p");
      exampleZh.className = "example-zh";
      exampleZh.lang = "zh-CN";
      exampleZh.textContent = item.exampleZh;
      body.append(meaning, example, exampleZh);
      if (item.note) {
        var note = document.createElement("p");
        note.className = "example-zh";
        note.textContent = item.note;
        body.appendChild(note);
      }
      card.append(summary, body);
      host.appendChild(card);
    });
  }

  function renderReadingLyrics() {
    var host = document.getElementById("reading-lyrics");
    data.readingStanzas.forEach(function (stanza) {
      var stanzaNode = document.createElement("div");
      stanzaNode.className = "stanza";
      stanza.forEach(function (line) {
        var row = document.createElement("div");
        row.className = "reading-line";
        var italian = document.createElement("p");
        italian.className = "it";
        italian.lang = "it";
        italian.textContent = line.it;
        var chinese = document.createElement("p");
        chinese.className = "translation";
        chinese.lang = "zh-CN";
        chinese.textContent = line.zh;
        row.append(italian, chinese);
        stanzaNode.appendChild(row);
        readingRows.push(row);
        timedRows.push({ element: row, time: Number(line.time) });
      });
      host.appendChild(stanzaNode);
    });
    var hasTimeline = timedRows.length > 0 && timedRows.every(function (row, index) {
      return Number.isFinite(row.time) && (index === 0 || row.time > timedRows[index - 1].time);
    });
    if (hasTimeline) document.getElementById("sync-option").hidden = false;
    else timedRows = [];
  }

  function showScreen(id) {
    [audio1, audio3].forEach(function (audio) { audio.pause(); });
    screens.forEach(function (screen) {
      screen.classList.toggle("active", screen.id === id);
    });
    if (id === "part3" && firstPart3Visit) {
      audio3.currentTime = 0;
      firstPart3Visit = false;
    }
    window.scrollTo(0, 0);
    var heading = document.querySelector("#" + id + " h1, #" + id + " h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  function checkAnswers() {
    var inputs = Array.from(document.querySelectorAll(".lyric-input"));
    var correct = 0;
    inputs.forEach(function (input) {
      var isCorrect = normalize(input.value) === normalize(input.dataset.answer);
      input.classList.toggle("correct", isCorrect);
      input.classList.toggle("incorrect", !isCorrect);
      input.setAttribute("aria-invalid", String(!isCorrect));
      var old = input.parentElement.querySelector(".correction");
      if (old) old.remove();
      if (isCorrect) {
        correct += 1;
      } else {
        var correction = document.createElement("span");
        correction.className = "correction";
        correction.textContent = "Risposta: " + input.dataset.answer;
        input.parentElement.appendChild(correction);
      }
    });
    var percent = Math.round(correct / inputs.length * 100);
    var score = document.getElementById("score");
    score.textContent = "Risultato: " + correct + " / " + inputs.length + " · " + percent + "%";
    score.hidden = false;
    document.getElementById("retry").hidden = correct === inputs.length;
    document.getElementById("future-note").hidden = false;
    document.getElementById("to-part2").hidden = false;
    score.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function retryAnswers() {
    document.querySelectorAll(".lyric-input").forEach(function (input) {
      input.classList.remove("correct", "incorrect");
      input.removeAttribute("aria-invalid");
      var correction = input.parentElement.querySelector(".correction");
      if (correction) correction.remove();
    });
    document.getElementById("score").hidden = true;
    document.getElementById("future-note").hidden = true;
    document.getElementById("to-part2").hidden = true;
    document.getElementById("retry").hidden = true;
    document.querySelector(".lyric-input").focus();
  }

  function updateTimeline() {
    if (!timedRows.length) return;
    var current = 0;
    timedRows.forEach(function (row, index) { if (audio3.currentTime >= row.time) current = index; });
    timedRows.forEach(function (row, index) {
      row.element.classList.toggle("current", index === current);
      row.element.classList.toggle("past", index < current);
      row.element.classList.toggle("future", index > current);
    });
    if (!audio3.paused && document.getElementById("auto-scroll").checked) {
      timedRows[current].element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function restart() {
    [audio1, audio3].forEach(function (audio) { audio.pause(); audio.currentTime = 0; });
    document.getElementById("lyrics-form").reset();
    retryAnswers();
    document.querySelectorAll(".vocab-card").forEach(function (card) { card.open = false; });
    translationsVisible = true;
    document.getElementById("toggle-translation").textContent = "Nascondi la traduzione";
    document.getElementById("toggle-translation").setAttribute("aria-pressed", "true");
    readingRows.forEach(function (row) { row.classList.remove("translation-hidden", "current", "past", "future"); });
    firstPart3Visit = true;
    showScreen("home");
  }

  renderFillLyrics();
  renderVocabulary();
  renderReadingLyrics();
  setMedia();

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-go]");
    if (button) showScreen(button.dataset.go);
  });
  document.getElementById("lyrics-form").addEventListener("submit", function (event) { event.preventDefault(); });
  document.getElementById("lyrics-form").addEventListener("keydown", function (event) {
    if (event.key === "Enter") event.preventDefault();
  });
  document.getElementById("check").addEventListener("click", checkAnswers);
  document.getElementById("retry").addEventListener("click", retryAnswers);
  document.getElementById("restart").addEventListener("click", restart);
  document.getElementById("toggle-translation").addEventListener("click", function (event) {
    translationsVisible = !translationsVisible;
    readingRows.forEach(function (row) { row.classList.toggle("translation-hidden", !translationsVisible); });
    event.currentTarget.textContent = translationsVisible ? "Nascondi la traduzione" : "Mostra la traduzione";
    event.currentTarget.setAttribute("aria-pressed", String(translationsVisible));
  });
  audio3.addEventListener("timeupdate", updateTimeline);
  audio3.addEventListener("seeked", updateTimeline);
}());
