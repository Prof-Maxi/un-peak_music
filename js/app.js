// Datenstruktur für Songs und Empfehlungen
let songData = {
    weekly: {
        currentWeek: [
            {
                id: 1,
                title: "Song Titel 1",
                artist: "Künstler 1",
                cover: "https://placehold.co/300",
                recommender: "Max",
                description: "Ein kurzer Kommentar zum Song und warum er empfohlen wird."
            },
            {
                id: 2,
                title: "Song Titel 2",
                artist: "Künstler 2",
                cover: "https://placehold.co/300",
                recommender: "Johannes",
                description: "Ein kurzer Kommentar zum Song und warum er empfohlen wird."
            },
            {
                id: 3,
                title: "Song Titel 3",
                artist: "Künstler 3",
                cover: "https://placehold.co/300",
                recommender: "Lukas",
                description: "Ein kurzer Kommentar zum Song und warum er empfohlen wird."
            }
        ],
        previousWeeks: [
            // Vorherige Wochen hier
        ]
    },
    monthly: {
        currentMonth: [],
        previousMonths: [],
        votes: {}
    },
    yearly: {
        currentYear: [],
        previousYears: [],
        votes: {}
    }
};

// Lokale Speicherung
function saveData() {
    localStorage.setItem('musicRecommendations', JSON.stringify(songData));
}

function loadData() {
    const savedData = localStorage.getItem('musicRecommendations');
    if (savedData) {
        songData = JSON.parse(savedData);
    }
}

// Initialisierung
function init() {
    loadData();
    
    // Seite identifizieren und entsprechende Funktionen aufrufen
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === '' || currentPage === 'index.html') {
        renderWeeklyRecommendations();
    } else if (currentPage === 'monthly-voting.html') {
        renderMonthlyVoting();
    } else if (currentPage === 'yearly-voting.html') {
        renderYearlyVoting();
    }
}

// Wöchentliche Empfehlungen rendern
function renderWeeklyRecommendations() {
    // Aktuelle Woche
    const weeklyContainer = document.querySelector('.weekly-recommendations .recommendations');
    if (weeklyContainer) {
        weeklyContainer.innerHTML = '';
        
        songData.weekly.currentWeek.forEach(song => {
            const songCard = createSongCard(song);
            weeklyContainer.appendChild(songCard);
        });
    }
    
    // Vorherige Wochen
    const previousContainer = document.querySelector('.previous-weeks .recommendations');
    if (previousContainer && songData.weekly.previousWeeks.length > 0) {
        previousContainer.innerHTML = '';
        
        songData.weekly.previousWeeks[0].forEach(song => {
            const songCard = createSongCard(song);
            previousContainer.appendChild(songCard);
        });
    }
}

// Song-Karte erstellen
function createSongCard(song) {
    const card = document.createElement('div');
    card.className = 'recommendation-card';
    
    card.innerHTML = `
        <div class="album-cover">
            <img src="${song.cover}" alt="${song.title} Album Cover">
            <div class="play-button">
                <i class="fas fa-play"></i>
            </div>
        </div>
        <div class="song-info">
            <h4>${song.title}</h4>
            <p class="artist">${song.artist}</p>
            <p class="recommender">Empfohlen von: ${song.recommender}</p>
            <p class="description">${song.description}</p>
        </div>
    `;
    
    return card;
}

// Monatliches Voting rendern
function renderMonthlyVoting() {
    const votingContainer = document.getElementById('monthly-voting-container');
    if (!votingContainer) return;
    
    votingContainer.innerHTML = '';
    
    // Sammle alle Songs des aktuellen Monats
    if (songData.monthly.currentMonth.length === 0) {
        // Wenn noch keine Songs für den aktuellen Monat vorhanden sind,
        // nehmen wir die aktuellen Wochenempfehlungen
        songData.monthly.currentMonth = [...songData.weekly.currentWeek];
    }
    
    songData.monthly.currentMonth.forEach((song, index) => {
        const votingCard = createVotingCard(song, index, 'monthly');
        votingContainer.appendChild(votingCard);
    });
    
    renderMonthlyResults();
}

// Jährliches Voting rendern
function renderYearlyVoting() {
    const votingContainer = document.getElementById('yearly-voting-container');
    if (!votingContainer) return;
    
    votingContainer.innerHTML = '';
    
    // Sammle alle monatlichen Gewinner für das jährliche Voting
    if (songData.yearly.currentYear.length === 0) {
        // Für Demo-Zwecke: Wenn noch keine Songs für das aktuelle Jahr vorhanden sind,
        // nehmen wir die aktuellen Monatsempfehlungen
        songData.yearly.currentYear = [...songData.monthly.currentMonth];
    }
    
    songData.yearly.currentYear.forEach((song, index) => {
        const votingCard = createVotingCard(song, index, 'yearly');
        votingContainer.appendChild(votingCard);
    });
    
    renderYearlyResults();
}

// Voting-Karte erstellen
function createVotingCard(song, index, votingType) {
    const card = document.createElement('div');
    card.className = 'voting-card';
    
    const votes = votingType === 'monthly' ? 
        (songData.monthly.votes[index] || 0) : 
        (songData.yearly.votes[index] || 0);
    
    card.innerHTML = `
        <div class="album-cover">
            <img src="${song.cover}" alt="${song.title} Album Cover">
        </div>
        <div class="song-info">
            <h4>${song.title}</h4>
            <p class="artist">${song.artist}</p>
            <p class="recommender">Empfohlen von: ${song.recommender}</p>
        </div>
        <div class="voting-controls">
            <button class="vote-button" data-index="${index}" data-type="${votingType}">
                <i class="fas fa-vote-yea"></i> Abstimmen
            </button>
            <span class="vote-count">${votes} Stimmen</span>
        </div>
    `;
    
    // Event-Listener für Abstimm-Button
    const voteButton = card.querySelector('.vote-button');
    voteButton.addEventListener('click', function() {
        const songIndex = this.getAttribute('data-index');
        const voteType = this.getAttribute('data-type');
        
        vote(songIndex, voteType);
    });
    
    return card;
}

// Abstimmen
function vote(songIndex, voteType) {
    const index = parseInt(songIndex);
    
    if (voteType === 'monthly') {
        // Prüfen, ob der Benutzer bereits abgestimmt hat
        const hasVoted = localStorage.getItem('monthlyVoted');
        if (hasVoted) {
            alert('Du hast in diesem Monat bereits abgestimmt!');
            return;
        }
        
        // Stimme zählen
        if (!songData.monthly.votes[index]) {
            songData.monthly.votes[index] = 0;
        }
        songData.monthly.votes[index]++;
        
        // Abstimmung speichern
        localStorage.setItem('monthlyVoted', 'true');
        saveData();
        renderMonthlyResults();
        renderMonthlyVoting();
    } else if (voteType === 'yearly') {
        // Prüfen, ob der Benutzer bereits abgestimmt hat
        const hasVoted = localStorage.getItem('yearlyVoted');
        if (hasVoted) {
            alert('Du hast in diesem Jahr bereits abgestimmt!');
            return;
        }
        
        // Stimme zählen
        if (!songData.yearly.votes[index]) {
            songData.yearly.votes[index] = 0;
        }
        songData.yearly.votes[index]++;
        
        // Abstimmung speichern
        localStorage.setItem('yearlyVoted', 'true');
        saveData();
        renderYearlyResults();
        renderYearlyVoting();
    }
}

// Monatliche Ergebnisse rendern
function renderMonthlyResults() {
    const resultsContainer = document.querySelector('#monthly-results .results-chart');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = '';
    
    // Ergebnisse sortieren
    const sortedResults = Object.entries(songData.monthly.votes)
        .map(([index, votes]) => {
            return {
                song: songData.monthly.currentMonth[index],
                votes: votes || 0,
                index: parseInt(index)
            };
        })
        .sort((a, b) => b.votes - a.votes);
    
    // Top 3 anzeigen
    const top3 = sortedResults.slice(0, 3);
    
    if (top3.length === 0) {
        resultsContainer.innerHTML = '<p>Noch keine Stimmen abgegeben.</p>';
        return;
    }
    
    top3.forEach((result, i) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        resultItem.innerHTML = `
            <div class="result-rank">${i + 1}</div>
            <div class="result-info">
                <h4>${result.song.title}</h4>
                <p>${result.song.artist}</p>
            </div>
            <div class="result-votes">${result.votes} Stimmen</div>
        `;
        
        resultsContainer.appendChild(resultItem);
    });
}

// Jährliche Ergebnisse rendern
function renderYearlyResults() {
    const resultsContainer = document.querySelector('#yearly-results .results-chart');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = '';
    
    // Ergebnisse sortieren
    const sortedResults = Object.entries(songData.yearly.votes)
        .map(([index, votes]) => {
            return {
                song: songData.yearly.currentYear[index],
                votes: votes || 0,
                index: parseInt(index)
            };
        })
        .sort((a, b) => b.votes - a.votes);
    
    // Top 3 anzeigen
    const top3 = sortedResults.slice(0, 3);
    
    if (top3.length === 0) {
        resultsContainer.innerHTML = '<p>Noch keine Stimmen abgegeben.</p>';
        return;
    }
    
    top3.forEach((result, i) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        resultItem.innerHTML = `
            <div class="result-rank">${i + 1}</div>
            <div class="result-info">
                <h4>${result.song.title}</h4>
                <p>${result.song.artist}</p>
            </div>
            <div class="result-votes">${result.votes} Stimmen</div>
        `;
        
        resultsContainer.appendChild(resultItem);
    });
}

// Seite initialisieren
document.addEventListener('DOMContentLoaded', init);