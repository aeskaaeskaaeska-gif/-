
import React, { useState, useEffect, useCallback } from 'react';
import { WORD_LIST } from './constants';
import { GameState } from './types';
import type { Word, ShuffledLetter, AnswerLetter } from './types';
import Confetti from './components/Confetti';
import WordManagementModal from './components/WordManagementModal';

// --- Utility Functions ---
const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

// --- Audio Utility ---
let audioCtx: AudioContext | null = null;
const getAudioContext = () => {
  if (typeof window !== 'undefined') {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (e) {
        console.error("Web Audio API is not supported in this browser");
        return null;
      }
    }
  }
  return audioCtx;
};

const playCorrectSound = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const playNote = (frequency: number, startTime: number, duration: number) => {
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'triangle'; // A softer, more "game-like" sound
    oscillator.frequency.setValueAtTime(frequency, startTime);

    // A quick attack and decay envelope to make it sound plucky
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  };

  const now = ctx.currentTime;
  const noteDuration = 0.12;
  const noteGap = 0.09;
  
  // Upbeat C Major arpeggio for a celebratory feel
  const C4 = 261.63;
  const E4 = 329.63;
  const G4 = 392.00;
  const C5 = 523.25;

  playNote(C4, now, noteDuration);
  playNote(E4, now + noteGap, noteDuration);
  playNote(G4, now + noteGap * 2, noteDuration);
  playNote(C5, now + noteGap * 3, noteDuration * 1.5); // Hold the last note slightly longer
};


// --- SVG Icons ---
const BackspaceIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z" />
  </svg>
);
const SkipIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 010 1.953l-7.108 4.062A1.125 1.125 0 013 16.81V8.688zM12.75 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 010 1.953l-7.108 4.062A1.125 1.125 0 0112.75 16.81V8.688z" />
  </svg>
);
const SpeakerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
    </svg>
);


// --- UI Components ---
interface HeaderProps {
    accent: 'en-US' | 'en-GB';
    onAccentChange: (accent: 'en-US' | 'en-GB') => void;
    onOpenWordModal: () => void;
}

const Header: React.FC<HeaderProps> = ({ accent, onAccentChange, onOpenWordModal }) => (
    <header className="text-center p-4 w-full">
        <h1 className="text-4xl md:text-5xl font-bold font-poppins text-gray-900 tracking-wide text-shadow">
            Word Whiz Quiz
        </h1>
        <p className="text-gray-600 mt-1">영단어 퀴즈 게임</p>
        <div className="mt-4 flex justify-center items-center flex-wrap gap-2">
            <button
                onClick={() => onAccentChange('en-US')}
                aria-pressed={accent === 'en-US'}
                className={`px-4 py-1 text-sm font-semibold rounded-full transition-colors duration-200 ${accent === 'en-US' ? 'bg-blue-500 text-white shadow-lg' : 'bg-black/5 text-gray-700 hover:bg-black/10'}`}
            >
                🇺🇸 미국 발음
            </button>
            <button
                onClick={() => onAccentChange('en-GB')}
                aria-pressed={accent === 'en-GB'}
                className={`px-4 py-1 text-sm font-semibold rounded-full transition-colors duration-200 ${accent === 'en-GB' ? 'bg-red-500 text-white shadow-lg' : 'bg-black/5 text-gray-700 hover:bg-black/10'}`}
            >
                🇬🇧 영국 발음
            </button>
             <button
                onClick={onOpenWordModal}
                className="px-4 py-1 text-sm font-semibold rounded-full transition-colors duration-200 bg-green-500 text-white shadow-lg hover:bg-green-600"
            >
                단어 추가/관리
            </button>
        </div>
    </header>
);

interface GameScreenProps {
  currentWord: Word;
  shuffledLetters: ShuffledLetter[];
  answer: AnswerLetter[];
  onSelectLetter: (letter: ShuffledLetter) => void;
  onDeleteLetter: () => void;
  onSkip: () => void;
  onReplayAudio: () => void;
  isIncorrect: boolean;
  score: number;
  currentWordIndex: number;
  totalWords: number;
}

const GameScreen: React.FC<GameScreenProps> = ({
  currentWord, shuffledLetters, answer, onSelectLetter, onDeleteLetter, onSkip, onReplayAudio, isIncorrect, score, currentWordIndex, totalWords
}) => {
  const incorrectAnimation = isIncorrect ? 'animate-shake' : '';
  return (
    <div className="w-full max-w-2xl mx-auto bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl p-6 md:p-8 text-gray-900 border border-gray-200/80">
      {/* Score and Progress */}
      <div className="flex justify-between items-center mb-6">
        <div className="font-poppins text-2xl bg-purple-100 text-purple-800 px-4 py-1 rounded-lg">Score: {score}</div>
        <div className="text-lg font-semibold">{currentWordIndex + 1} / {totalWords}</div>
      </div>
      
      {/* Korean Hint */}
      <div className="text-center bg-black/5 rounded-lg p-4 mb-6 flex items-center justify-center relative">
        <div className="flex-grow">
          <p className="text-sm text-gray-600">다음 단어의 뜻은 무엇일까요?</p>
          <p className="text-4xl md:text-5xl font-bold mt-2">{currentWord.korean}</p>
        </div>
        <button 
          onClick={onReplayAudio} 
          aria-label="Replay word pronunciation"
          className="absolute right-4 p-2 text-gray-500 hover:text-gray-900 transition-colors duration-200 rounded-full hover:bg-black/5">
          <SpeakerIcon />
        </button>
      </div>

      {/* Answer Area */}
      <div className={`flex justify-center items-center gap-2 mb-8 ${incorrectAnimation}`}>
        {currentWord.english.split('').map((_, index) => (
          <div key={index} className={`flex items-center justify-center w-12 h-14 md:w-16 md:h-20 rounded-lg border-2 transition-all duration-300 ${isIncorrect ? 'border-red-400 bg-red-100' : 'border-gray-300 bg-gray-50/50'} ${answer[index] ? 'border-purple-400' : ''}`}>
            <span className="text-3xl md:text-4xl font-bold font-poppins">
              {answer[index]?.char || ''}
            </span>
          </div>
        ))}
      </div>
      
      {/* Letter Options */}
      <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-8">
        {shuffledLetters.map((letter) => (
          <button
            key={letter.id}
            onClick={() => onSelectLetter(letter)}
            disabled={letter.isUsed}
            className="w-12 h-12 md:w-14 md:h-14 text-2xl font-bold font-poppins rounded-lg transition-all duration-200 ease-in-out
            bg-white/50 border border-gray-300 shadow-sm text-gray-800
            enabled:hover:bg-purple-500 enabled:hover:scale-110 enabled:hover:text-white enabled:hover:border-purple-500
            disabled:bg-gray-200/50 disabled:text-gray-400/80 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {letter.char}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        <button onClick={onDeleteLetter} className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
          <BackspaceIcon /> 지우기
        </button>
        <button onClick={onSkip} className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
          <SkipIcon /> 건너뛰기
        </button>
      </div>
    </div>
  );
};


const CorrectOverlay: React.FC = () => (
    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col justify-center items-center z-10 animate-fade-in pointer-events-none">
        <Confetti />
        <h2 className="text-6xl font-bold text-green-500 font-poppins">Correct!</h2>
    </div>
);

const EndScreen: React.FC<{ score: number; totalWords: number; onRestart: () => void }> = ({ score, totalWords, onRestart }) => (
  <div className="w-full max-w-md mx-auto bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl p-8 text-center text-gray-900 border border-gray-200/80 animate-fade-in">
      <h2 className="text-4xl font-bold font-poppins mb-2">Game Over!</h2>
      <p className="text-xl mb-6">수고하셨습니다!</p>
       {totalWords > 0 ? (
        <>
            <div className="bg-black/5 rounded-lg p-6 mb-8">
                <p className="text-lg text-gray-600">Final Score</p>
                <p className="text-6xl font-bold font-poppins text-yellow-500 my-2">{score}</p>
                <p className="text-lg">{`You got ${score / 10} out of ${totalWords} words right!`}</p>
            </div>
            <button 
                onClick={onRestart}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xl py-4 px-10 rounded-lg transition-transform hover:scale-105"
            >
                Play Again
            </button>
        </>
      ) : (
        <p className="text-lg text-amber-600">단어장에 단어를 추가하고 게임을 시작하세요!</p>
      )}
  </div>
);


// --- Main App Component ---

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.LOADING);
  const [words, setWords] = useState<Word[]>([]);
  const [wordList, setWordList] = useState<Word[]>(() => {
    try {
        const savedWords = localStorage.getItem('wordWhizQuizWords');
        return savedWords ? JSON.parse(savedWords) : WORD_LIST;
    } catch (error) {
        console.error("Failed to parse words from localStorage", error);
        return WORD_LIST;
    }
  });
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [shuffledLetters, setShuffledLetters] = useState<ShuffledLetter[]>([]);
  const [answer, setAnswer] = useState<AnswerLetter[]>([]);
  const [score, setScore] = useState(0);
  const [accent, setAccent] = useState<'en-US' | 'en-GB'>('en-US');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    try {
        localStorage.setItem('wordWhizQuizWords', JSON.stringify(wordList));
    } catch (error) {
        console.error("Failed to save words to localStorage", error);
    }
  }, [wordList]);

  useEffect(() => {
    // This effect's purpose is to ensure the browser's voice list is populated.
    // It's a common pattern to call getVoices() once to trigger the async loading.
    const synth = window.speechSynthesis;
    const triggerVoiceLoad = () => {
         // The event listener has served its purpose, so we can remove it.
         synth.removeEventListener('voiceschanged', triggerVoiceLoad);
    };
    synth.addEventListener('voiceschanged', triggerVoiceLoad);
    // This call is important to kick off the process in some browsers.
    synth.getVoices();
  }, []);

  const speak = useCallback((text: string, lang: 'en-US' | 'en-GB') => {
    if (!('speechSynthesis' in window)) {
        console.error('Text-to-speech not supported in this browser.');
        return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.lang = lang;

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang === lang) || voices.find(v => v.lang.startsWith(lang.split('-')[0]));

    if (voice) {
        utterance.voice = voice;
    }

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const setupNewWord = useCallback((index: number, wordPool: Word[]) => {
    if (index >= wordPool.length || wordPool.length === 0) {
      setGameState(GameState.FINISHED);
      return;
    }
    
    const newWord = wordPool[index];
    setCurrentWordIndex(index);
    const letters = newWord.english.split('');
    const shuffled = shuffleArray(letters).map((char, i) => ({
      char,
      id: i,
      isUsed: false,
    }));
    setShuffledLetters(shuffled);
    setAnswer([]);
    setGameState(GameState.PLAYING);
    speak(newWord.english, accent);
  }, [speak, accent]);

  const startGameWithList = useCallback((list: Word[]) => {
    if (list.length > 0) {
        const newWordOrder = shuffleArray(list);
        setWords(newWordOrder);
        setScore(0);
        setCurrentWordIndex(0);
        setupNewWord(0, newWordOrder);
    } else {
        setWords([]);
        setGameState(GameState.FINISHED);
    }
  }, [setupNewWord]);

  useEffect(() => {
    startGameWithList(wordList);
  }, []); // Only runs once on initial mount

  const handleSaveWords = (newWordList: Word[]) => {
      setWordList(newWordList);
      startGameWithList(newWordList);
  };

  const handleResetWords = () => {
    setWordList(WORD_LIST);
    startGameWithList(WORD_LIST);
  };

  const handleSelectLetter = (selectedLetter: ShuffledLetter) => {
    if (gameState !== GameState.PLAYING || selectedLetter.isUsed) return;
    
    setAnswer(prev => [...prev, { char: selectedLetter.char, sourceId: selectedLetter.id }]);
    setShuffledLetters(prev => prev.map(l => l.id === selectedLetter.id ? { ...l, isUsed: true } : l));
  };
  
  const handleDeleteLetter = () => {
    if (gameState !== GameState.PLAYING || answer.length === 0) return;
    
    const lastLetter = answer[answer.length - 1];
    setAnswer(prev => prev.slice(0, -1));
    setShuffledLetters(prev => prev.map(l => l.id === lastLetter.sourceId ? { ...l, isUsed: false } : l));
  };

  const handleNextWord = useCallback(() => {
    const nextIndex = currentWordIndex + 1;
    setupNewWord(nextIndex, words);
  }, [currentWordIndex, words, setupNewWord]);

  const handleSkip = () => {
    if (gameState !== GameState.PLAYING) return;
    handleNextWord();
  };
  
  const handleReplayAudio = useCallback(() => {
    if (words.length > 0) {
        speak(words[currentWordIndex].english, accent);
    }
  }, [accent, currentWordIndex, speak, words]);

  useEffect(() => {
    // FIX: Changed NodeJS.Timeout to ReturnType<typeof setTimeout> for browser compatibility.
    let timer: ReturnType<typeof setTimeout>;

    if (words.length > 0 && answer.length === words[currentWordIndex]?.english.length) {
      const answerString = answer.map(l => l.char).join('');
      if (answerString === words[currentWordIndex].english) {
        setGameState(GameState.CORRECT);
        setScore(prev => prev + 10);
        playCorrectSound();
        timer = setTimeout(() => {
          handleNextWord();
        }, 1500);
      } else {
        setGameState(GameState.INCORRECT);
        timer = setTimeout(() => {
          setAnswer([]);
          setShuffledLetters(prev => prev.map(l => ({ ...l, isUsed: false })));
          setGameState(GameState.PLAYING);
        }, 800);
      }
    }
    
    return () => {
        if(timer) {
            clearTimeout(timer);
        }
    };
  }, [answer, currentWordIndex, words, handleNextWord]);

  const renderContent = () => {
    if (gameState === GameState.LOADING && words.length === 0) {
      return <div className="text-gray-800 text-2xl">Loading Game...</div>;
    }
    if (gameState === GameState.FINISHED || words.length === 0) {
      return <EndScreen score={score} totalWords={wordList.length} onRestart={() => startGameWithList(wordList)} />;
    }

    const currentWord = words[currentWordIndex];
    return (
      <div className="relative">
        <GameScreen
          currentWord={currentWord}
          shuffledLetters={shuffledLetters}
          answer={answer}
          onSelectLetter={handleSelectLetter}
          onDeleteLetter={handleDeleteLetter}
          onSkip={handleSkip}
          onReplayAudio={handleReplayAudio}
          isIncorrect={gameState === GameState.INCORRECT}
          score={score}
          currentWordIndex={currentWordIndex}
          totalWords={words.length}
        />
        {gameState === GameState.CORRECT && <CorrectOverlay />}
      </div>
    );
  };
  
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 text-gray-900 flex flex-col items-center justify-center p-4">
      <style>{`
        .text-shadow { text-shadow: 1px 1px 2px rgba(0,0,0,0.1); }
        @keyframes shake {
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }
        .animate-shake { animation: shake 0.82s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
        
        /* Custom scrollbar for webkit browsers */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.05);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.2);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(0,0,0,0.3);
        }
      `}</style>
      <Header accent={accent} onAccentChange={setAccent} onOpenWordModal={() => setIsModalOpen(true)} />
      <div className="w-full flex-grow flex items-center justify-center">
        {renderContent()}
      </div>
       <WordManagementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialWords={wordList}
        onSave={handleSaveWords}
        onReset={handleResetWords}
      />
    </main>
  );
};

export default App;
