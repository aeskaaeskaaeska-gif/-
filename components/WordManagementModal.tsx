
import React, { useState, useEffect } from 'react';
import type { Word } from '../types';

interface WordManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialWords: Word[];
  onSave: (newWordList: Word[]) => void;
  onReset: () => void;
}

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.067-2.09 1.02-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
);

const WordManagementModal: React.FC<WordManagementModalProps> = ({ isOpen, onClose, initialWords, onSave, onReset }) => {
  const [words, setWords] = useState<Word[]>(initialWords);
  const [newEnglish, setNewEnglish] = useState('');
  const [newKorean, setNewKorean] = useState('');

  useEffect(() => {
    if (isOpen) {
        // Ensure all existing words are lowercased when the modal is opened.
        // This handles cases where words were saved with uppercase letters previously.
        setWords(initialWords.map(word => ({ ...word, english: word.english.toLowerCase() })));
    }
  }, [initialWords, isOpen]);
  
  if (!isOpen) return null;

  const handleAddWord = () => {
    if (newEnglish.trim() && newKorean.trim()) {
      const newWord: Word = { english: newEnglish.trim().toLowerCase(), korean: newKorean.trim() };
      if (!words.some(w => w.english === newWord.english)) {
        setWords([...words, newWord]);
        setNewEnglish('');
        setNewKorean('');
      } else {
        alert('This word already exists in the list.');
      }
    }
  };

  const handleDeleteWord = (englishWord: string) => {
    setWords(words.filter(w => w.english !== englishWord));
  };

  const handleSave = () => {
    onSave(words);
    onClose();
  };
  
  const handleReset = () => {
      onReset();
      onClose();
  };

  const handleClose = () => {
    setWords(initialWords); // Revert any changes if closed without saving
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-md z-50 flex justify-center items-center p-4 animate-fade-in" onClick={handleClose}>
      <div className="bg-white border border-gray-200 rounded-2xl shadow-lg w-full max-w-4xl h-[90vh] flex flex-col p-6 md:p-8 text-gray-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900 font-poppins">나만의 단어장</h2>
            <button onClick={handleClose} className="text-gray-400 hover:text-black transition-colors text-3xl font-bold">&times;</button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 flex-grow overflow-hidden">
            {/* Add Word Form */}
            <div className="flex flex-col gap-4 bg-gray-50/80 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">새 단어 추가하기</h3>
                <div>
                    <label htmlFor="english-word" className="block text-sm font-medium text-gray-600 mb-1">English Word</label>
                    <input 
                        type="text" 
                        id="english-word"
                        value={newEnglish}
                        onChange={(e) => setNewEnglish(e.target.value.toLowerCase())}
                        placeholder="e.g., programming"
                        className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-purple-500 focus:border-purple-500"
                        autoCapitalize="none"
                    />
                </div>
                <div>
                    <label htmlFor="korean-meaning" className="block text-sm font-medium text-gray-600 mb-1">Korean Meaning</label>
                    <input 
                        type="text" 
                        id="korean-meaning"
                        value={newKorean}
                        onChange={(e) => setNewKorean(e.target.value)}
                        placeholder="e.g., 프로그래밍"
                        className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-purple-500 focus:border-purple-500"
                    />
                </div>
                <button 
                    onClick={handleAddWord}
                    className="mt-auto bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105"
                >
                    추가하기
                </button>
            </div>

            {/* Word List */}
            <div className="flex flex-col bg-gray-50/80 p-6 rounded-lg overflow-hidden">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">현재 단어 목록 ({words.length})</h3>
                <div className="flex-grow overflow-y-auto pr-2">
                    {words.map((word, index) => (
                        <div key={index} className="flex justify-between items-center bg-white p-3 rounded-md mb-2 shadow-sm border border-gray-200/80">
                            <div>
                                <p className="font-bold font-poppins text-lg text-gray-900">{word.english}</p>
                                <p className="text-sm text-gray-500">{word.korean}</p>
                            </div>
                            <button onClick={() => handleDeleteWord(word.english)} className="text-gray-400 hover:text-red-500 transition-colors p-2">
                                <TrashIcon />
                            </button>
                        </div>
                    ))}
                     {words.length === 0 && (
                        <div className="text-center text-gray-500 py-10">
                            단어 목록이 비어있습니다.
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row justify-end gap-4">
             <button 
                onClick={handleReset}
                className="bg-red-600/80 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-transform hover:scale-105"
            >
                기본 단어장으로 초기화
            </button>
            <button 
                onClick={handleSave}
                className="bg-green-600/80 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105"
            >
                저장하고 게임 시작
            </button>
        </div>
      </div>
    </div>
  );
};

export default WordManagementModal;
