/**
 * ReadingTime Calculator
 * Estimates reading time, speaking time, and reading level
 */

// Constants for reading speeds (words per minute)
const READING_SPEEDS = {
    average: 200,    // Average adult reading speed
    fast: 300,       // Fast/comprehensive reading
    speaking: 130    // Average speaking rate
};

// Sample text for demonstration
const SAMPLE_TEXT = `The Art of Reading Well

Reading is not merely the decoding of symbols on a page. It is an active engagement between mind and text, a conversation that spans centuries and continents. When we read well, we do not simply absorb information; we enter into dialogue with the author, questioning, agreeing, and sometimes disagreeing with the ideas presented.

The average adult reads at approximately 200 words per minute when reading for comprehension. This speed allows for adequate understanding of most texts, from novels to news articles. However, reading speeds vary considerably based on the complexity of the material, the reader's familiarity with the subject, and the purpose of reading.

Speed reading techniques can push this to 300 words per minute or higher, though often at the cost of deep comprehension. For casual reading, such as blogs or light fiction, faster speeds work well. For dense technical material or philosophical texts, even 200 words per minute may feel rushed.

When we speak, we typically use about 130 words per minute. This is why a thirty-minute speech is roughly 3,900 words. The spoken word has a different rhythm than the written word, with pauses for emphasis and breath that slow the pace considerably.

Understanding your reading speed and the time required for various texts helps in planning and scheduling. Whether preparing for a presentation, estimating study time, or simply deciding whether to start that lengthy novel, knowing the reading time brings clarity to our relationship with text.`;

// DOM Elements
const textInput = document.getElementById('text-input');
const clearBtn = document.getElementById('clear-btn');
const sampleBtn = document.getElementById('sample-btn');

// Stat elements
const wordCountEl = document.getElementById('word-count');
const charCountEl = document.getElementById('char-count');
const avgReadingTimeEl = document.getElementById('avg-reading-time');
const fastReadingTimeEl = document.getElementById('fast-reading-time');
const speakingTimeEl = document.getElementById('speaking-time');
const readingLevelEl = document.getElementById('reading-level');

// Detail elements
const sentenceCountEl = document.getElementById('sentence-count');
const paragraphCountEl = document.getElementById('paragraph-count');
const avgSentenceLengthEl = document.getElementById('avg-sentence-length');
const complexWordCountEl = document.getElementById('complex-word-count');

/**
 * Format time in minutes, showing seconds for short texts
 */
function formatTime(minutes) {
    if (minutes < 1) {
        const seconds = Math.round(minutes * 60);
        return `${seconds} sec`;
    }
    if (minutes < 60) {
        const wholeMinutes = Math.floor(minutes);
        const seconds = Math.round((minutes - wholeMinutes) * 60);
        if (seconds > 0) {
            return `${wholeMinutes} min ${seconds} sec`;
        }
        return `${wholeMinutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    if (remainingMinutes > 0) {
        return `${hours} hr ${remainingMinutes} min`;
    }
    return `${hours} hr`;
}

/**
 * Count words in text
 */
function countWords(text) {
    const cleanText = text.trim().replace(/\s+/g, ' ');
    if (!cleanText) return 0;
    return cleanText.split(/\s+/).length;
}

/**
 * Count characters (with and without spaces)
 */
function countCharacters(text) {
    return {
        withSpaces: text.length,
        withoutSpaces: text.replace(/\s/g, '').length
    };
}

/**
 * Count sentences
 */
function countSentences(text) {
    const sentences = text.trim().split(/[.!?]+/).filter(s => s.trim().length > 0);
    return sentences.length;
}

/**
 * Count paragraphs
 */
function countParagraphs(text) {
    const paragraphs = text.trim().split(/\n\s*\n/).filter(p => p.trim().length > 0);
    return paragraphs.length;
}

/**
 * Count complex words (3+ syllables, excluding common suffixes)
 */
function countComplexWords(text) {
    const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
    let complexCount = 0;
    
    const commonSuffixes = /(es|ed|ing|ly|ment|ness|tion|sion|able|ible|ful|less)$/;
    
    words.forEach(word => {
        if (word.length <= 3) return; // Skip short words
        
        // Count syllables (simplified algorithm)
        let syllables = 0;
        const vowels = 'aeiouy';
        let prevWasVowel = false;
        
        for (let i = 0; i < word.length; i++) {
            const isVowel = vowels.includes(word[i]);
            if (isVowel && !prevWasVowel) {
                syllables++;
            }
            prevWasVowel = isVowel;
        }
        
        // Adjust for silent e
        if (word.endsWith('e') && syllables > 1) {
            syllables--;
        }
        
        // Ensure at least 1 syllable
        syllables = Math.max(1, syllables);
        
        if (syllables >= 3) {
            complexCount++;
        }
    });
    
    return complexCount;
}

/**
 * Calculate reading level based on Flesch-Kincaid inspired metrics
 */
function calculateReadingLevel(text, wordCount, sentenceCount) {
    if (wordCount < 10 || sentenceCount < 1) return '-';
    
    const avgSentenceLength = wordCount / sentenceCount;
    const complexWords = countComplexWords(text);
    const percentComplex = (complexWords / wordCount) * 100;
    
    // Simplified reading level calculation
    // Lower score = easier to read
    const score = (avgSentenceLength * 0.5) + (percentComplex * 0.3);
    
    if (score < 8) return 'Simple';
    if (score < 12) return 'Moderate';
    if (score < 16) return 'Complex';
    return 'Very Complex';
}

/**
 * Calculate all statistics and update UI
 */
function calculateStats() {
    const text = textInput.value;
    
    // Basic counts
    const wordCount = countWords(text);
    const charCount = countCharacters(text);
    const sentenceCount = countSentences(text);
    const paragraphCount = countParagraphs(text);
    
    // Calculate times
    const avgReadingMinutes = wordCount / READING_SPEEDS.average;
    const fastReadingMinutes = wordCount / READING_SPEEDS.fast;
    const speakingMinutes = wordCount / READING_SPEEDS.speaking;
    
    // Reading level
    const readingLevel = calculateReadingLevel(text, wordCount, sentenceCount);
    
    // Complex words
    const complexWords = countComplexWords(text);
    
    // Average sentence length
    const avgSentenceLength = sentenceCount > 0 ? (wordCount / sentenceCount).toFixed(1) : 0;
    
    // Update UI
    wordCountEl.textContent = wordCount.toLocaleString();
    charCountEl.textContent = charCount.withoutSpaces.toLocaleString();
    avgReadingTimeEl.textContent = formatTime(avgReadingMinutes);
    fastReadingTimeEl.textContent = formatTime(fastReadingMinutes);
    speakingTimeEl.textContent = formatTime(speakingMinutes);
    readingLevelEl.textContent = readingLevel;
    
    // Update details
    sentenceCountEl.textContent = sentenceCount.toLocaleString();
    paragraphCountEl.textContent = paragraphCount.toLocaleString();
    avgSentenceLengthEl.textContent = avgSentenceLength;
    complexWordCountEl.textContent = complexWords.toLocaleString();
}

/**
 * Clear the input
 */
function clearInput() {
    textInput.value = '';
    calculateStats();
    textInput.focus();
}

/**
 * Load sample text
 */
function loadSample() {
    textInput.value = SAMPLE_TEXT;
    calculateStats();
}

// Event listeners
textInput.addEventListener('input', calculateStats);
clearBtn.addEventListener('click', clearInput);
sampleBtn.addEventListener('click', loadSample);

// Initialize
calculateStats();
