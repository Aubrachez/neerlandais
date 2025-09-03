// Variables globales
let currentPage = 'home-page';
let currentMode = '';
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let data = {}; // Sera chargé à partir de data.json

// Éléments DOM
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('nav a');
const optionCards = document.querySelectorAll('.option-card');
const themeSelect = document.getElementById('theme-select');
const vocabList = document.getElementById('vocab-list');
const practiceTitle = document.getElementById('practice-title');
const scoreElement = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const exerciseContent = document.getElementById('exercise-content');
const currentElement = document.getElementById('current');
const totalElement = document.getElementById('total');
const questionContainer = document.getElementById('question-container');
const userAnswer = document.getElementById('user-answer');
const submitButton = document.getElementById('submit-answer');
const resultContainer = document.getElementById('result-container');
const resultText = document.getElementById('result-text');
const nextButton = document.getElementById('next-question');

// Chargement des données
fetch('data.json')
    .then(response => response.json())
    .then(jsonData => {
        data = jsonData;
        initializeApp();
    })
    .catch(error => console.error('Erreur de chargement des données:', error));

// Initialisation de l'application
function initializeApp() {
    // Remplir le sélecteur de thèmes
    populateThemeSelector();
    
    // Gestionnaires d'événements pour la navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = link.id.replace('-link', '-page');
            showPage(targetPage);
        });
    });
    
    // Gestionnaires d'événements pour les cartes d'options
    optionCards.forEach(card => {
        card.addEventListener('click', () => {
            const mode = card.getAttribute('data-mode');
            startPractice(mode);
        });
    });
    
    // Gestionnaire d'événements pour le sélecteur de thèmes
    themeSelect.addEventListener('change', () => {
        displayVocabularyByTheme();
    });
    
    // Gestionnaires d'événements pour les exercices
    submitButton.addEventListener('click', checkAnswer);
    nextButton.addEventListener('click', nextQuestion);
    userAnswer.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
}

// Afficher une page spécifique
function showPage(pageId) {
    pages.forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    currentPage = pageId;
}

// Remplir le sélecteur de thèmes
function populateThemeSelector() {
    const themes = data.vocabularyThemes;
    themeSelect.innerHTML = '<option value="">Sélectionnez un thème</option>';
    
    themes.forEach(theme => {
        const option = document.createElement('option');
        option.value = theme.theme;
        option.textContent = theme.theme;
        themeSelect.appendChild(option);
    });
}

// Afficher le vocabulaire par thème
function displayVocabularyByTheme() {
    const selectedTheme = themeSelect.value;
    if (!selectedTheme) return;
    
    const theme = data.vocabularyThemes.find(t => t.theme === selectedTheme);
    if (!theme) return;
    
    vocabList.innerHTML = '';
    
    theme.words.forEach(wordPair => {
        const vocabItem = document.createElement('div');
        vocabItem.className = 'vocab-item';
        vocabItem.innerHTML = `
            <p><strong>Français:</strong> ${wordPair.fr}</p>
            <p><strong>Néerlandais:</strong> ${wordPair.nl}</p>
        `;
        vocabList.appendChild(vocabItem);
    });
}

// Démarrer la pratique avec un mode spécifique
function startPractice(mode) {
    currentMode = mode;
    score = 0;
    currentQuestionIndex = 0;
    scoreElement.textContent = score;
    
    // Préparer les questions selon le mode
    switch(mode) {
        case 'fr-nl':
            currentQuestions = prepareVocabularyQuestions('fr-nl');
            practiceTitle.textContent = 'Français → Néerlandais';
            break;
        case 'nl-fr':
            currentQuestions = prepareVocabularyQuestions('nl-fr');
            practiceTitle.textContent = 'Néerlandais → Français';
            break;
        case 'conjugation':
            currentQuestions = prepareConjugationQuestions();
            practiceTitle.textContent = 'Conjugaison de verbes';
            break;
        case 'word-order':
            currentQuestions = prepareWordOrderQuestions();
            practiceTitle.textContent = 'Ordre des mots';
            break;
        case 'shuffle':
            currentQuestions = prepareShuffleQuestions();
            practiceTitle.textContent = 'Mode Aléatoire';
            break;
    }
    
    // Afficher la page de pratique
    showPage('practice-page');
    
    // Masquer l'écran de démarrage et afficher le contenu de l'exercice
    startScreen.classList.add('hidden');
    exerciseContent.classList.remove('hidden');
    
    // Afficher la première question
    showQuestion();
}

// Préparer les questions de vocabulaire
function prepareVocabularyQuestions(direction) {
    const questions = [];
    const allWords = getAllVocabularyWords();
    
    // Mélanger les mots
    const shuffledWords = [...allWords].sort(() => Math.random() - 0.5);
    
    // Prendre les 10 premiers mots
    const selectedWords = shuffledWords.slice(0, 10);
    
    selectedWords.forEach(word => {
        if (direction === 'fr-nl') {
            questions.push({
                type: 'vocabulary',
                question: `Comment dit-on "${word.fr}" en néerlandais ?`,
                answer: word.nl,
                direction: 'fr-nl'
            });
        } else {
            questions.push({
                type: 'vocabulary',
                question: `Comment dit-on "${word.nl}" en français ?`,
                answer: word.fr,
                direction: 'nl-fr'
            });
        }
    });
    
    return questions;
}

// Préparer les questions de conjugaison
function prepareConjugationQuestions() {
    const questions = [];
    const conjugations = data.conjugationExercises;
    
    // Mélanger les exercices
    const shuffledConjugations = [...conjugations].sort(() => Math.random() - 0.5);
    
    // Prendre les 10 premiers exercices
    const selectedConjugations = shuffledConjugations.slice(0, 10);
    
    selectedConjugations.forEach(exercise => {
        questions.push({
            type: 'conjugation',
            question: exercise.sentence.replace('___', '<span class="blank">___</span>'),
            answer: exercise.correctForm,
            verb: exercise.verb,
            fullSentence: exercise.sentence.replace('___', exercise.correctForm)
        });
    });
    
    return questions;
}

// Préparer les questions d'ordre des mots
function prepareWordOrderQuestions() {
    const questions = [];
    const wordOrderExercises = data.wordOrderExercises;
    
    // Mélanger les exercices
    const shuffledExercises = [...wordOrderExercises].sort(() => Math.random() - 0.5);
    
    // Prendre les 10 premiers exercices
    const selectedExercises = shuffledExercises.slice(0, 10);
    
    selectedExercises.forEach(exercise => {
        questions.push({
            type: 'word-order',
            question: `Reconstituez la phrase néerlandaise pour: "${exercise.fr}"`,
            words: exercise.nl.split(' ').sort(() => Math.random() - 0.5),
            answer: exercise.nl
        });
    });
    
    return questions;
}

// Préparer les questions en mode aléatoire
function prepareShuffleQuestions() {
    const allQuestions = [];
    
    // Ajouter des questions de vocabulaire dans les deux sens
    const vocabQuestionsFRNL = prepareVocabularyQuestions('fr-nl');
    const vocabQuestionsNLFR = prepareVocabularyQuestions('nl-fr');
    
    // Ajouter des questions de conjugaison
    const conjugationQuestions = prepareConjugationQuestions();
    
    // Ajouter des questions d'ordre des mots
    const wordOrderQuestions = prepareWordOrderQuestions();
    
    // Combiner toutes les questions
    allQuestions.push(
        ...vocabQuestionsFRNL.slice(0, 3),
        ...vocabQuestionsNLFR.slice(0, 2),
        ...conjugationQuestions.slice(0, 3),
        ...wordOrderQuestions.slice(0, 2)
    );
    
    // Mélanger toutes les questions
    return allQuestions.sort(() => Math.random() - 0.5);
}

// Obtenir tous les mots de vocabulaire de tous les thèmes
function getAllVocabularyWords() {
    const allWords = [];
    data.vocabularyThemes.forEach(theme => {
        theme.words.forEach(wordPair => {
            allWords.push(wordPair);
        });
    });
    return allWords;
}

// Afficher la question actuelle
function showQuestion() {
    if (currentQuestionIndex >= currentQuestions.length) {
        // Toutes les questions ont été répondues
        showResults();
        return;
    }
    
    const question = currentQuestions[currentQuestionIndex];
    currentElement.textContent = currentQuestionIndex + 1;
    totalElement.textContent = currentQuestions.length;
    
    // Réinitialiser l'interface
    userAnswer.value = '';
    userAnswer.disabled = false;
    submitButton.disabled = false;
    resultContainer.classList.add('hidden');
    questionContainer.innerHTML = '';
    
    // Afficher la question selon son type
    switch(question.type) {
        case 'vocabulary':
            displayVocabularyQuestion(question);
            break;
        case 'conjugation':
            displayConjugationQuestion(question);
            break;
        case 'word-order':
            displayWordOrderQuestion(question);
            break;
    }
}

// Afficher une question de vocabulaire
function displayVocabularyQuestion(question) {
    const questionElement = document.createElement('div');
    questionElement.innerHTML = `<p>${question.question}</p>`;
    questionContainer.appendChild(questionElement);
    
    // Préparer l'interface de réponse
    userAnswer.classList.remove('hidden');
    userAnswer.focus();
}

// Afficher une question de conjugaison
function displayConjugationQuestion(question) {
    const questionElement = document.createElement('div');
    questionElement.innerHTML = `
        <p>Conjuguez le verbe "${question.verb}" correctement:</p>
        <p>${question.question}</p>
    `;
    questionContainer.appendChild(questionElement);
    
    // Préparer l'interface de réponse
    userAnswer.classList.remove('hidden');
    userAnswer.focus();
}

// Afficher une question d'ordre des mots
function displayWordOrderQuestion(question) {
    const questionElement = document.createElement('div');
    questionElement.innerHTML = `<p>${question.question}</p>`;
    
    const wordBank = document.createElement('div');
    wordBank.className = 'word-bank';
    wordBank.id = 'word-bank';
    
    question.words.forEach((word, index) => {
        const wordElement = document.createElement('span');
        wordElement.className = 'word-item';
        wordElement.textContent = word;
        wordElement.setAttribute('data-word', word);
        wordElement.addEventListener('click', () => {
            // Logique pour sélectionner le mot
            selectWord(word, index);
        });
        wordBank.appendChild(wordElement);
    });
    
    const answerArea = document.createElement('div');
    answerArea.className = 'answer-area';
    answerArea.id = 'answer-area';
    
    // Créer des emplacements pour les mots
    for (let i = 0; i < question.words.length; i++) {
        const slot = document.createElement('span');
        slot.className = 'answer-slot';
        slot.id = `slot-${i}`;
        answerArea.appendChild(slot);
    }
    
    questionElement.appendChild(wordBank);
    questionElement.appendChild(answerArea);
    questionContainer.appendChild(questionElement);
    
    // Cacher le champ de réponse textuel
    userAnswer.classList.add('hidden');
    
    // Variables pour suivre l'ordre des mots sélectionnés
    window.selectedWords = [];
}

// Fonction pour sélectionner un mot (pour les exercices d'ordre des mots)
function selectWord(word, index) {
    const selectedWords = window.selectedWords || [];
    selectedWords.push(word);
    window.selectedWords = selectedWords;
    
    // Mettre à jour l'interface
    updateWordOrderInterface();
}

// Mettre à jour l'interface pour les exercices d'ordre des mots
function updateWordOrderInterface() {
    const answerArea = document.getElementById('answer-area');
    answerArea.innerHTML = '';
    
    window.selectedWords.forEach((word, index) => {
        const slot = document.createElement('span');
        slot.className = 'answer-slot filled';
        slot.textContent = word;
        slot.id = `slot-${index}`;
        answerArea.appendChild(slot);
    });
    
    // Si tous les mots ont été sélectionnés, permettre la soumission
    if (window.selectedWords.length === currentQuestions[currentQuestionIndex].words.length) {
        submitButton.disabled = false;
    }
}

// Vérifier la réponse
function checkAnswer() {
    const question = currentQuestions[currentQuestionIndex];
    let isCorrect = false;
    let userResponse = '';
    
    // Récupérer la réponse selon le type de question
    if (question.type === 'word-order') {
        userResponse = window.selectedWords.join(' ');
        isCorrect = userResponse === question.answer;
    } else {
        userResponse = userAnswer.value.trim();
        // Pour les questions de vocabulaire, accepter plusieurs réponses possibles
        if (question.type === 'vocabulary') {
            const possibleAnswers = question.answer.split('/').map(a => a.trim());
            isCorrect = possibleAnswers.includes(userResponse);
        } else {
            isCorrect = userResponse.toLowerCase() === question.answer.toLowerCase();
        }
    }
    
    // Afficher le résultat
    resultContainer.classList.remove('hidden');
    resultContainer.className = isCorrect ? 'correct' : 'incorrect';
    
    if (isCorrect) {
        resultText.innerHTML = '<strong>Correct!</strong>';
        score++;
        scoreElement.textContent = score;
    } else {
        let correctAnswer = question.answer;
        
        // Pour les questions de conjugaison, montrer la phrase complète
        if (question.type === 'conjugation') {
            correctAnswer = question.fullSentence;
        }
        
        resultText.innerHTML = `<strong>Incorrect.</strong> La bonne réponse est: <strong>${correctAnswer}</strong>`;
    }
    
    // Désactiver les entrées
    userAnswer.disabled = true;
    submitButton.disabled = true;
}

// Passer à la question suivante
function nextQuestion() {
    currentQuestionIndex++;
    showQuestion();
}

// Afficher les résultats finaux
function showResults() {
    questionContainer.innerHTML = `
        <h3>Exercice terminé!</h3>
        <p>Votre score final: ${score}/${currentQuestions.length}</p>
        <p>${getScoreMessage(score, currentQuestions.length)}</p>
    `;
    
    answerContainer.classList.add('hidden');
    resultContainer.classList.add('hidden');
    
    // Ajouter un bouton pour recommencer
    const restartButton = document.createElement('button');
    restartButton.textContent = 'Recommencer';
    restartButton.addEventListener('click', () => {
        startPractice(currentMode);
    });
    questionContainer.appendChild(restartButton);
}

// Obtenir un message en fonction du score
function getScoreMessage(score, total) {
    const percentage = (score / total) * 100;
    
    if (percentage >= 90) {
        return 'Excellent travail!';
    } else if (percentage >= 70) {
        return 'Bon travail!';
    } else if (percentage >= 50) {
        return 'Pas mal! Continuez à pratiquer.';
    } else {
        return 'Continuez à pratiquer, vous vous améliorerez!';
    }
}