import { useState } from "react";
import "./App.css";

// Word bank (category → hanzi + pinyin)
const wordBank = {
  Numbers: [
    { hanzi: "一", pinyin: "yi" },
    { hanzi: "二", pinyin: "er" },
    { hanzi: "三", pinyin: "san" },
    { hanzi: "十", pinyin: "shi" },
    { hanzi: "百", pinyin: "bai" },
  ],
  Animals: [
    { hanzi: "猫", pinyin: "mao" },
    { hanzi: "狗", pinyin: "gou" },
    { hanzi: "马", pinyin: "ma" },
    { hanzi: "鱼", pinyin: "yu" },
    { hanzi: "鸟", pinyin: "niao" },
  ],
  Food: [
    { hanzi: "米饭", pinyin: "mifan" },
    { hanzi: "面条", pinyin: "miantiao" },
    { hanzi: "苹果", pinyin: "pingguo" },
    { hanzi: "水", pinyin: "shui" },
    { hanzi: "茶", pinyin: "cha" },
  ],
  Daily: [
    { hanzi: "人", pinyin: "ren" },
    { hanzi: "家", pinyin: "jia" },
    { hanzi: "书", pinyin: "shu" },
    { hanzi: "车", pinyin: "che" },
    { hanzi: "学校", pinyin: "xuexiao" },
  ],
};

export default function App() {
  const categories = Object.keys(wordBank);
  const [category, setCategory] = useState(categories[0]);
  const [currentWord, setCurrentWord] = useState(
    getRandomWord(categories[0])
  );
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [progress, setProgress] = useState(
    initProgress(categories, wordBank)
  );

  function getRandomWord(cat) {
    const words = wordBank[cat];
    return words[Math.floor(Math.random() * words.length)];
  }

  function initProgress(cats, bank) {
    const obj = {};
    cats.forEach((cat) => {
      obj[cat] = {
        seen: new Set(),
        correct: new Set(),
      };
    });
    return obj;
  }

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setCategory(newCategory);
    setCurrentWord(getRandomWord(newCategory));
    setFeedback("");
    setInput("");
  };

  const checkAnswer = () => {
    const userAnswer = input.trim().toLowerCase();
    setAttempts(attempts + 1);

    setProgress((prev) => {
      const newProg = { ...prev };
      newProg[category].seen.add(currentWord.hanzi);

      if (userAnswer === currentWord.pinyin) {
        setScore(score + 1);
        newProg[category].correct.add(currentWord.hanzi);
        setFeedback(
          `✅ Correct! "${currentWord.hanzi}" = ${currentWord.pinyin}`
        );
      } else {
        setFeedback(
          `❌ Wrong! "${currentWord.hanzi}" = ${currentWord.pinyin}, not "${userAnswer}"`
        );
      }

      return newProg;
    });

    // Next word
    setCurrentWord(getRandomWord(category));
    setInput("");
  };

  const speakWord = () => {
    const utterance = new SpeechSynthesisUtterance(currentWord.hanzi);
    utterance.lang = "zh-CN"; // Chinese Mandarin
    window.speechSynthesis.speak(utterance);
  };

  // Calculate progress %
  const seenCount = progress[category].seen.size;
  const correctCount = progress[category].correct.size;
  const totalWords = wordBank[category].length;
  const progressPercent = ((correctCount / totalWords) * 100).toFixed(0);

  return (
    <div className="app">
      <h1>Chinese Learning Quiz 🀄</h1>

      <div className="controls">
        <label>Choose Category: </label>
        <select value={category} onChange={handleCategoryChange}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        <h2 className="hanzi">{currentWord.hanzi}</h2>
        <button className="audio-btn" onClick={speakWord}>
          🔊 Hear Pronunciation
        </button>

        <input
          type="text"
          placeholder="Enter Pinyin"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
        />
        <button onClick={checkAnswer}>Submit</button>
        <p className="feedback">{feedback}</p>
        <p className="score">
          Score: {score} / {attempts}
        </p>

        <div className="progress-box">
          <p>
            Progress in <b>{category}</b>: {correctCount}/10 words
            mastered
          </p>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <p>{progressPercent}% Complete</p>
        </div>
      </div>
    </div>
  );
}
