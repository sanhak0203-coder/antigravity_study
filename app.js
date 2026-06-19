/**
 * app.js
 * Main client-side script for Soccer Stats Hub
 */

// Application State
let appState = {
  mode: 'demo', // 'demo' or 'api'
  apiConfig: {
    provider: 'apisports', // 'apisports' or 'rapidapi'
    apiKey: ''
  },
  recentSearches: [],
  isFreePlan: false, // Automatically set to true when free-tier season restriction is detected
  playerCache: {}, // In-memory cache: { playerId: { seasonsList: [], stats: { seasonYear: statsData } } }
  activeTab: 'single-search', // 'single-search' or 'compare'
  
  // Single Player View State
  activePlayer: null, // { player: {}, seasons: [], currentSeason: 2023, loadedSeasons: { 2023: {} } }
  
  // Compare State
  comparedPlayers: [] // Array of: { player: {}, seasons: [], selectedSeason: 2023, selectedSeasonStats: {} }
};

// DOM Elements
const elements = {
  modeBadge: document.getElementById('mode-badge'),
  btnSettings: document.getElementById('btn-settings'),
  settingsModal: document.getElementById('settings-modal'),
  modalClose: document.getElementById('modal-close'),
  btnSaveSettings: document.getElementById('btn-save-settings'),
  btnTestConnection: document.getElementById('btn-test-connection'),
  apiProviderSelect: document.getElementById('api-provider'),
  apiKeyInput: document.getElementById('api-key'),
  connectionStatusBox: document.getElementById('connection-test-status'),
  
  tabs: document.querySelectorAll('.tab-button'),
  tabContents: document.querySelectorAll('.tab-content'),
  
  searchInput: document.getElementById('search-input'),
  searchClearBtn: document.getElementById('search-clear-btn'),
  autocompleteList: document.getElementById('autocomplete-list'),
  recentSearchPills: document.getElementById('recent-search-pills'),
  
  // Single view
  playerProfileCard: document.getElementById('player-profile-card'),
  playerStatsCard: document.getElementById('player-stats-card'),
  
  // Compare view
  btnClearCompare: document.getElementById('btn-clear-compare'),
  compareSlots: document.querySelectorAll('.compare-slot'),
  compareResultsSection: document.getElementById('comparison-results'),
  compareEmptyState: document.getElementById('compare-empty-state'),
  compareCardsSlider: document.getElementById('compare-cards-slider'),
  comparisonMetricTable: document.getElementById('comparison-metric-table')
};

// Debounce timer for search
let searchDebounceTimer = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  setupEventListeners();
  renderRecentSearches();
  updateModeUI();
});

// Load Settings from LocalStorage
function loadSettings() {
  const savedKey = localStorage.getItem('soccer_api_key');
  const savedProvider = localStorage.getItem('soccer_api_provider');
  const savedHistory = localStorage.getItem('soccer_search_history');
  
  if (savedKey) {
    appState.apiConfig.apiKey = savedKey;
    appState.apiConfig.provider = savedProvider || 'apisports';
    appState.mode = 'api';
    elements.apiKeyInput.value = savedKey;
    elements.apiProviderSelect.value = appState.apiConfig.provider;
  } else {
    appState.mode = 'demo';
  }
  
  if (savedHistory) {
    try {
      appState.recentSearches = JSON.parse(savedHistory);
    } catch(e) {
      appState.recentSearches = [];
    }
  }
}

// Update Header / Mode Indicator UI
function updateModeUI() {
  if (appState.mode === 'api') {
    elements.modeBadge.textContent = 'API Mode';
    elements.modeBadge.className = 'badge api-badge';
  } else {
    elements.modeBadge.textContent = 'Demo Mode';
    elements.modeBadge.className = 'badge demo-badge';
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Modal toggle
  elements.btnSettings.addEventListener('click', () => {
    elements.connectionStatusBox.classList.add('hidden');
    elements.settingsModal.classList.remove('hidden');
  });
  
  elements.modalClose.addEventListener('click', () => {
    elements.settingsModal.classList.add('hidden');
  });
  
  // Save Settings
  elements.btnSaveSettings.addEventListener('click', () => {
    const key = elements.apiKeyInput.value.trim();
    const provider = elements.apiProviderSelect.value;
    
    if (key) {
      localStorage.setItem('soccer_api_key', key);
      localStorage.setItem('soccer_api_provider', provider);
      appState.apiConfig.apiKey = key;
      appState.apiConfig.provider = provider;
      appState.mode = 'api';
    } else {
      localStorage.removeItem('soccer_api_key');
      localStorage.removeItem('soccer_api_provider');
      appState.apiConfig.apiKey = '';
      appState.mode = 'demo';
    }
    
    updateModeUI();
    elements.settingsModal.classList.add('hidden');
    
    // Clear page details and reset plan constraints when switching modes/saving new keys
    appState.activePlayer = null;
    appState.comparedPlayers = [];
    appState.playerCache = {};
    appState.isFreePlan = false;
    renderSinglePlayerView();
    renderCompareView();
  });
  
  // Test connection
  elements.btnTestConnection.addEventListener('click', async () => {
    const tempKey = elements.apiKeyInput.value.trim();
    const tempProvider = elements.apiProviderSelect.value;
    
    if (!tempKey) {
      showTestStatus('API Key를 먼저 입력해 주세요.', 'error');
      return;
    }
    
    showTestStatus('연결 테스트 중...', 'loading');
    
    try {
      const data = await fetchFromAPI('status', tempProvider, tempKey);
      if (data.response && data.response.account) {
        showTestStatus(`연결 성공! 계정: ${data.response.account.firstname} ${data.response.account.lastname}`, 'success');
      } else {
        showTestStatus('연결 실패: API 응답 형식이 올바르지 않습니다.', 'error');
      }
    } catch (err) {
      showTestStatus(`연결 실패: ${err.message}`, 'error');
    }
  });

  // Tab Switcher
  elements.tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      elements.tabs.forEach(t => t.classList.remove('active'));
      elements.tabContents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      const tabId = tab.dataset.tab;
      document.getElementById(`tab-${tabId}`).classList.add('active');
      appState.activeTab = tabId;
    });
  });

  // Search input events
  elements.searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    
    if (query.length > 0) {
      elements.searchClearBtn.style.display = 'block';
    } else {
      elements.searchClearBtn.style.display = 'none';
      elements.autocompleteList.classList.add('hidden');
      return;
    }
    
    // Debounce autocomplete suggestions
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      handleSearchAutocomplete(query);
    }, 300);
  });
  
  elements.searchClearBtn.addEventListener('click', () => {
    elements.searchInput.value = '';
    elements.searchClearBtn.style.display = 'none';
    elements.autocompleteList.classList.add('hidden');
    elements.searchInput.focus();
  });
  
  // Close suggestion dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!elements.searchInput.contains(e.target) && !elements.autocompleteList.contains(e.target)) {
      elements.autocompleteList.classList.add('hidden');
    }
  });
  
  // Compare view clean
  elements.btnClearCompare.addEventListener('click', () => {
    appState.comparedPlayers = [];
    renderCompareView();
  });
}

// Show settings modal test status message
function showTestStatus(msg, type) {
  elements.connectionStatusBox.classList.remove('hidden', 'success', 'error');
  elements.connectionStatusBox.textContent = msg;
  
  if (type === 'success') {
    elements.connectionStatusBox.classList.add('success');
  } else if (type === 'error') {
    elements.connectionStatusBox.classList.add('error');
  }
}

// Fetch helper from API-Football
async function fetchFromAPI(endpoint, provider = appState.apiConfig.provider, key = appState.apiConfig.apiKey) {
  const baseUrl = provider === 'rapidapi'
    ? 'https://api-football-v1.p.rapidapi.com/v3'
    : 'https://v3.football.api-sports.io';
    
  const headers = {};
  if (provider === 'rapidapi') {
    headers['x-rapidapi-key'] = key;
    headers['x-rapidapi-host'] = 'api-football-v1.p.rapidapi.com';
  } else {
    headers['x-apisports-key'] = key;
  }
  
  const response = await fetch(`${baseUrl}/${endpoint}`, { headers });
  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(`HTTP Error: 403 (접근 권한 없음)
- 원인 1: 선택하신 'API 제공처(RapidAPI 또는 API-Sports)'가 실제 키를 발급받은 사이트와 일치하지 않습니다.
- 원인 2: API 키가 잘못 입력되었거나 활성화되지 않았습니다.
- 원인 3: API 서비스 구독(무료 구독 포함) 절차가 완료되지 않았습니다.`);
    }
    throw new Error(`HTTP Error: ${response.status}`);
  }
  
  const data = await response.json();
  if (data.errors && Object.keys(data.errors).length > 0) {
    throw new Error(Object.values(data.errors).join(', '));
  }
  return data;
}

// ==========================================
// Search & Autocomplete Engine
// ==========================================

async function handleSearchAutocomplete(query) {
  // 1. Check local dictionary mapping for Korean input
  let englishQuery = query;
  let matches = [];
  
  // Convert query to lowercase for matching
  const queryLower = query.toLowerCase();
  
  // Find in nameMap keys (Korean names)
  for (const [krName, enName] of Object.entries(PLAYERS_DICT.nameMap)) {
    if (krName.includes(query) || krName.toLowerCase().includes(queryLower)) {
      matches.push({
        type: 'map',
        krName: krName,
        enName: enName,
        displayName: `${krName} (${enName})`
      });
    }
  }
  
  // 2. Load demo players matching query
  for (const [id, details] of Object.entries(PLAYERS_DICT.demoPlayers)) {
    const fullName = `${details.player.firstname} ${details.player.lastname}`.toLowerCase();
    const shortName = details.player.name.toLowerCase();
    
    if (fullName.includes(queryLower) || shortName.includes(queryLower)) {
      // Check if we already added a map match for this
      if (!matches.some(m => m.id === id)) {
        matches.push({
          type: 'demo',
          id: id,
          player: details.player,
          displayName: `${details.player.firstname} ${details.player.lastname} (Demo)`
        });
      }
    }
  }

  // If in API Mode and query is at least 3 characters, we can also look up from API
  if (appState.mode === 'api' && query.length >= 3) {
    // Translate Korean to English for API search
    let apiSearchTerm = query;
    const mapped = PLAYERS_DICT.nameMap[query];
    if (mapped) {
      apiSearchTerm = mapped;
    }
    
    try {
      const apiResults = await searchPlayersOnAPI(apiSearchTerm);
      apiResults.forEach(item => {
        // Only add if not duplicate
        if (!matches.some(m => m.id === item.player.id)) {
          matches.push({
            type: 'api',
            id: item.player.id,
            player: item.player,
            displayName: `${item.player.firstname} ${item.player.lastname} (${item.player.nationality})`
          });
        }
      });
    } catch (e) {
      console.error('API Autocomplete search failed:', e);
    }
  }
  
  // Render autocomplete dropdown
  renderAutocompleteList(matches, query);
}

// Search players on API-Football
async function searchPlayersOnAPI(name) {
  // API profiles search requires at least 4 letters
  if (name.length < 4) return [];
  
  const cacheKey = `search_${name}`;
  if (appState.playerCache[cacheKey]) {
    return appState.playerCache[cacheKey];
  }
  
  const data = await fetchFromAPI(`players/profiles?search=${encodeURIComponent(name)}`);
  const results = data.response || [];
  
  // Cache the search results
  appState.playerCache[cacheKey] = results;
  
  // Pre-seed individual player profiles to cache
  results.forEach(item => {
    const pId = item.player.id;
    if (!appState.playerCache[pId]) {
      appState.playerCache[pId] = {
        player: item.player,
        seasonsList: [],
        stats: {}
      };
    }
  });
  
  return results;
}

// Render the Autocomplete suggestion dropdown list
function renderAutocompleteList(matches, query) {
  elements.autocompleteList.innerHTML = '';
  
  if (matches.length === 0) {
    const noResult = document.createElement('div');
    noResult.className = 'suggestion-item';
    
    // Check if translated query or original query is too short
    let apiSearchTerm = query;
    const mapped = PLAYERS_DICT.nameMap[query];
    if (mapped) apiSearchTerm = mapped;
    const isTooShort = apiSearchTerm.length < 4;
    
    noResult.innerHTML = `
      <div class="suggestion-info">
        <span class="suggestion-name">일치하는 선수가 없습니다.</span>
        <span class="suggestion-desc">${isTooShort ? '실시간 검색을 위해 영어 이름 기준 최소 4자 이상 입력해 주세요.' : '영어로 정확한 성(Lastname)을 입력해 보세요 (예: messi, ronaldo).'}</span>
      </div>
    `;
    elements.autocompleteList.appendChild(noResult);
    elements.autocompleteList.classList.remove('hidden');
    return;
  }
  
  // Limit to top 6 results
  matches.slice(0, 6).forEach(match => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    
    let subTitle = '';
    if (match.type === 'map') {
      subTitle = appState.mode === 'demo' ? '⚠️ API 키 등록 필요 (데모 미지원)' : 'API 실시간 조회';
    } else if (match.type === 'demo') {
      subTitle = '데모 프로필 (오프라인 조회 가능)';
    } else {
      subTitle = match.player.nationality || '선수 프로필';
    }
    
    item.innerHTML = `
      <div class="suggestion-info">
        <span class="suggestion-name">${match.displayName}</span>
        <span class="suggestion-desc">${subTitle}</span>
      </div>
      <span class="suggestion-badge">${match.type.toUpperCase()}</span>
    `;
    
    item.addEventListener('click', () => {
      elements.autocompleteList.classList.add('hidden');
      elements.searchInput.value = '';
      elements.searchClearBtn.style.display = 'none';
      
      selectPlayer(match);
    });
    
    elements.autocompleteList.appendChild(item);
  });
  
  elements.autocompleteList.classList.remove('hidden');
}

// Handle player selection from autocomplete
async function selectPlayer(match) {
  let playerObj = null;
  let playerId = null;
  
  if (match.type === 'map') {
    // If Korean matched, perform a direct query for their mapped English name
    if (appState.mode === 'demo') {
      // In Demo Mode, check if the mapped English player is in our demo database
      // Search demo database for matching name
      const targetName = match.enName.toLowerCase();
      const matchedDemoId = Object.keys(PLAYERS_DICT.demoPlayers).find(id => {
        const dp = PLAYERS_DICT.demoPlayers[id].player;
        const dpName = `${dp.firstname} ${dp.lastname}`.toLowerCase();
        return dpName.includes(targetName) || dp.name.toLowerCase().includes(targetName);
      });
      
      if (matchedDemoId) {
        playerId = matchedDemoId;
      } else {
        alert('이 선수는 데모 버전에 포함되어 있지 않습니다. API 설정을 진행하시거나 손흥민, 메시, 호날두, 홀란드, 음바페를 검색해 보세요.');
        return;
      }
    } else {
      // In API Mode, fetch players from API
      try {
        const results = await searchPlayersOnAPI(match.enName);
        if (results.length > 0) {
          playerObj = results[0].player;
          playerId = playerObj.id;
        } else {
          alert('API에서 선수를 찾을 수 없습니다.');
          return;
        }
      } catch (err) {
        alert(`선수 조회 중 오류 발생: ${err.message}`);
        return;
      }
    }
  } else {
    playerObj = match.player;
    playerId = match.id || playerObj.id;
  }
  
  // Load player details
  await loadAndDisplayPlayer(playerId, playerObj);
}

// Load Player Profile and Seasons list, then display
async function loadAndDisplayPlayer(playerId, playerProfile = null) {
  // Show loading indicator in current views
  showLoadingState();
  
  try {
    let seasons = [];
    let profile = playerProfile;
    
    if (appState.mode === 'demo') {
      // Load offline demo player
      const demoData = PLAYERS_DICT.demoPlayers[playerId];
      profile = demoData.player;
      seasons = Object.keys(demoData.seasons).map(Number).sort((a,b) => b-a);
    } else {
      // API Mode
      // Check cache first
      if (!appState.playerCache[playerId]) {
        appState.playerCache[playerId] = { player: profile, seasonsList: [], stats: {} };
      }
      
      const cached = appState.playerCache[playerId];
      profile = cached.player || profile;
      
      // Fetch seasons if not in cache
      if (cached.seasonsList.length === 0) {
        const seasonsData = await fetchFromAPI(`players/seasons?player=${playerId}`);
        let rawSeasons = seasonsData.response || [];
        if (appState.isFreePlan) {
          rawSeasons = rawSeasons.filter(s => s >= 2022 && s <= 2024);
        }
        cached.seasonsList = rawSeasons;
      }
      seasons = cached.seasonsList;
    }
    
    if (seasons.length === 0) {
      throw new Error("사용 중이신 무료 API 플랜 범위(2022~2024)에 해당하는 선수의 시즌 기록이 존재하지 않거나 활성 시즌 목록이 없습니다.");
    }
    
    // Choose latest season by default
    let latestSeason = seasons[0];
    let statsData = null;
    
    // Try loading the latest season. If free plan restriction error is hit, try fallback to 2022-2024 range
    try {
      statsData = await fetchPlayerStats(playerId, latestSeason);
    } catch (err) {
      const isPlanRestriction = err.message.includes('plans do not have access') || err.message.includes('try from') || err.message.includes('Free plans');
      if (isPlanRestriction) {
        // Set global flag so future searches are pre-filtered
        appState.isFreePlan = true;
        
        // Filter the seasons list immediately for this load
        seasons = seasons.filter(s => s >= 2022 && s <= 2024);
        
        // Update cache
        if (appState.playerCache[playerId]) {
          appState.playerCache[playerId].seasonsList = seasons;
        }
        
        if (seasons.length > 0) {
          latestSeason = seasons[0];
          statsData = await fetchPlayerStats(playerId, latestSeason);
          
          // Show non-blocking alert/toast to the user
          setTimeout(() => {
            alert(`[알림] 사용 중이신 API 무료 플랜 정책으로 인해 최신 시즌 데이터 조회가 제한되어, 무료 범위에 해당하는 ${latestSeason}/${latestSeason+1} 시즌 기록을 대신 불러왔습니다.`);
          }, 300);
        } else {
          throw new Error("사용 중이신 무료 API 플랜 범위(2022~2024)에 해당하는 선수의 시즌 기록이 존재하지 않습니다.");
        }
      } else {
        throw err;
      }
    }
    
    // Save to history list
    saveToHistory(profile.id, `${profile.firstname} ${profile.lastname}`);
    
    // Perform action depending on current active tab
    if (appState.activeTab === 'single-search') {
      // Load to single player state
      appState.activePlayer = {
        player: profile,
        seasons: seasons,
        currentSeason: latestSeason,
        loadedSeasons: {
          [latestSeason]: statsData
        }
      };
      renderSinglePlayerView();
    } else {
      // Add to comparison list
      addPlayerToComparison(profile, seasons, latestSeason, statsData);
    }
    
  } catch (err) {
    alert(`선수 데이터를 불러오는 중 오류가 발생했습니다: ${err.message}`);
    clearLoadingState();
  }
}

// Fetch player stats for a specific season
async function fetchPlayerStats(playerId, season) {
  if (appState.mode === 'demo') {
    const demoData = PLAYERS_DICT.demoPlayers[playerId];
    return demoData.seasons[season] || null;
  }
  
  // API Mode: Check Cache
  const cached = appState.playerCache[playerId];
  if (cached && cached.stats[season]) {
    return cached.stats[season];
  }
  
  // Make API Request
  const data = await fetchFromAPI(`players?id=${playerId}&season=${season}`);
  const statsResponse = data.response || [];
  
  if (statsResponse.length === 0) {
    throw new Error(`${season} 시즌에 해당하는 통계 데이터가 없습니다.`);
  }
  
  // Get statistics array (player can have stats for multiple teams in a single season)
  const stats = statsResponse[0].statistics || [];
  
  // Update cache
  if (cached) {
    cached.stats[season] = stats;
    if (statsResponse[0] && statsResponse[0].player) {
      cached.player = statsResponse[0].player;
    }
  }
  
  return stats;
}

// ==========================================
// Rendering Single Player Tab
// ==========================================

function showLoadingState() {
  if (appState.activeTab === 'single-search') {
    elements.playerProfileCard.innerHTML = `<div class="empty-state-content"><div class="logo-icon">⏳</div><p>선수 프로필 로딩 중...</p></div>`;
    elements.playerProfileCard.classList.remove('empty-state');
    elements.playerStatsCard.innerHTML = `<div class="empty-state-content"><div class="logo-icon">📊</div><p>시즌 스탯 로딩 중...</p></div>`;
    elements.playerStatsCard.classList.remove('empty-state');
  }
}

function clearLoadingState() {
  if (appState.activeTab === 'single-search' && !appState.activePlayer) {
    elements.playerProfileCard.innerHTML = `<div class="empty-state-content"><div class="empty-icon">👤</div><p>선수를 검색하여 프로필을 확인하세요.</p></div>`;
    elements.playerProfileCard.classList.add('empty-state');
    elements.playerStatsCard.innerHTML = `<div class="empty-state-content"><div class="empty-icon">📊</div><p>선수를 검색하면 세부 시즌별 스탯과 통계가 여기에 표시됩니다.</p></div>`;
    elements.playerStatsCard.classList.add('empty-state');
  }
}

// Render player details on TAB 1
function renderSinglePlayerView() {
  const pData = appState.activePlayer;
  
  if (!pData) {
    elements.playerProfileCard.innerHTML = `<div class="empty-state-content"><div class="empty-icon">👤</div><p>선수를 검색하여 프로필을 확인하세요.</p></div>`;
    elements.playerProfileCard.classList.add('empty-state');
    elements.playerStatsCard.innerHTML = `<div class="empty-state-content"><div class="empty-icon">📊</div><p>선수를 검색하면 세부 시즌별 스탯과 통계가 여기에 표시됩니다.</p></div>`;
    elements.playerStatsCard.classList.add('empty-state');
    return;
  }
  
  elements.playerProfileCard.classList.remove('empty-state');
  elements.playerStatsCard.classList.remove('empty-state');
  
  const player = pData.player;
  const statsList = pData.loadedSeasons[pData.currentSeason];
  
  // Merge stats if player played for multiple teams in that season, or use the primary one.
  // For key indicators, we sum up stats across teams.
  const summaryStats = calculateSummaryStats(statsList);
  
  // 1. Render Left Profile Card
  const photo = player.photo || 'https://media.api-sports.io/football/players/empty.png';
  const primaryTeam = statsList && statsList[0] ? statsList[0].team : { name: '소속팀 없음', logo: '' };
  
  elements.playerProfileCard.innerHTML = `
    <div class="profile-avatar-wrapper">
      <img src="${photo}" alt="${player.name}" class="profile-photo" referrerpolicy="no-referrer" onerror="this.src='https://media.api-sports.io/football/players/empty.png'">
      ${primaryTeam.logo ? `<img src="${primaryTeam.logo}" alt="${primaryTeam.name}" class="profile-team-logo" referrerpolicy="no-referrer" title="${primaryTeam.name}">` : ''}
    </div>
    
    <div class="profile-meta">
      <h2>${player.firstname} <strong>${player.lastname}</strong></h2>
      <span class="nationality-flag" title="${player.nationality}">${player.nationality}</span>
    </div>
    
    <div class="profile-details-list">
      <div class="detail-item">
        <span class="label">나이</span>
        <span class="val">만 ${player.age || '-'}세</span>
      </div>
      <div class="detail-item">
        <span class="label">포지션</span>
        <span class="val">${translatePosition(summaryStats.position)}</span>
      </div>
      <div class="detail-item">
        <span class="label">소속팀</span>
        <span class="val">${primaryTeam.name}</span>
      </div>
      <div class="detail-item">
        <span class="label">키 / 몸무게</span>
        <span class="val">${player.height || '-'} / ${player.weight || '-'}</span>
      </div>
      <div class="detail-item">
        <span class="label">출생일</span>
        <span class="val">${(player.birth && player.birth.date) ? player.birth.date : '-'}</span>
      </div>
    </div>
  `;
  
  // 2. Render Right Stats Card
  // Build Season Dropdown options
  const seasonOptions = pData.seasons.map(s => 
    `<option value="${s}" ${s === pData.currentSeason ? 'selected' : ''}>${s}/${s+1} 시즌</option>`
  ).join('');
  
  // Rating class
  const ratingVal = parseFloat(summaryStats.rating);
  let ratingClass = 'rating-mid';
  if (ratingVal >= 7.5) ratingClass = 'rating-high';
  else if (ratingVal < 6.8) ratingClass = 'rating-low';
  
  let statsHTML = `
    <div class="stats-header-bar">
      <div class="stats-title">
        <h2>📊 시즌 스탯 대시보드</h2>
      </div>
      <div class="season-selector-wrapper">
        <label for="single-season-select">시즌 선택:</label>
        <select id="single-season-select" class="season-select">
          ${seasonOptions}
        </select>
      </div>
    </div>
    
    <!-- Key Indicators Row -->
    <div class="stats-overview-grid">
      <div class="metric-card">
        <span class="metric-label">출장 경기</span>
        <span class="metric-value">${summaryStats.appearances}</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">득점</span>
        <span class="metric-value" style="color: var(--accent-cyan);">${summaryStats.goals}</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">도움</span>
        <span class="metric-value" style="color: var(--accent-emerald);">${summaryStats.assists}</span>
      </div>
      <div class="metric-card rating-card">
        <span class="metric-label">시즌 평점</span>
        <span class="metric-value ${ratingClass}">${summaryStats.rating}</span>
      </div>
    </div>
  `;
  
  // Seasons Table Content
  statsHTML += `
    <div class="season-table-wrapper">
      <div class="section-subtitle">
        <span>📋</span>
        <span>출전 대회 상세 기록</span>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>대회 / 리그</th>
              <th>팀</th>
              <th>출장</th>
              <th>득점</th>
              <th>도움</th>
              <th>경고</th>
              <th>퇴장</th>
              <th>평점</th>
            </tr>
          </thead>
          <tbody>
  `;
  
  if (statsList && statsList.length > 0) {
    statsList.forEach(leagueStats => {
      const lgRating = parseFloat(leagueStats.games.rating || 0).toFixed(2);
      let lgRatingClass = 'rating-mid';
      if (lgRating >= 7.5) lgRatingClass = 'rating-high';
      else if (lgRating < 6.8) lgRatingClass = 'rating-low';

      statsHTML += `
        <tr>
          <td>
            ${leagueStats.league.logo ? `<img src="${leagueStats.league.logo}" alt="" class="table-team-logo" referrerpolicy="no-referrer">` : ''}
            <strong>${leagueStats.league.name}</strong>
          </td>
          <td>
            ${leagueStats.team.logo ? `<img src="${leagueStats.team.logo}" alt="" class="table-team-logo" referrerpolicy="no-referrer">` : ''}
            ${leagueStats.team.name}
          </td>
          <td>${leagueStats.games.appearances || 0}</td>
          <td>${leagueStats.goals.total || 0}</td>
          <td>${leagueStats.goals.assists || 0}</td>
          <td>${leagueStats.cards.yellow || 0} <span class="card-pill yellow"></span></td>
          <td>${leagueStats.cards.red || 0} <span class="card-pill red"></span></td>
          <td><span class="${lgRatingClass}">${leagueStats.games.rating ? parseFloat(leagueStats.games.rating).toFixed(2) : '-'}</span></td>
        </tr>
      `;
    });
  } else {
    statsHTML += `<tr><td colspan="8" style="text-align:center;">시즌 상세 기록이 없습니다.</td></tr>`;
  }
  
  statsHTML += `
          </tbody>
        </table>
      </div>
    </div>
  `;
  
  // If in API Mode, allow loading all career history
  if (appState.mode === 'api') {
    statsHTML += `
      <div class="season-table-wrapper" style="margin-top: 1.5rem; text-align: right;">
        <button id="btn-load-all-seasons" class="icon-button" style="display: inline-flex;">
          전체 시즌 커리어 테이블 조회하기
        </button>
        <p class="description" style="margin-top:0.35rem; font-size:0.75rem;">※주의: 전체 시즌 조회 시 여러 번의 API 요청이 전송되어 일일 쿼리가 차감될 수 있습니다.</p>
      </div>
      <div id="all-seasons-container" class="hidden">
        <div class="section-subtitle" style="margin-top: 1.5rem;">
          <span>👑</span>
          <span>연도별 전체 통계 (통산 기록)</span>
        </div>
        <div class="table-scroll">
          <table id="all-career-table">
            <thead>
              <tr>
                <th>시즌</th>
                <th>대표 팀</th>
                <th>출장 경기</th>
                <th>골</th>
                <th>도움</th>
                <th>평점</th>
              </tr>
            </thead>
            <tbody id="all-career-table-body">
              <!-- Dynamically populated -->
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else {
    // Demo Mode has all seasons loaded offline, so we can display the full career summary instantly!
    statsHTML += `
      <div class="season-table-wrapper" style="margin-top: 2rem;">
        <div class="section-subtitle">
          <span>🏆</span>
          <span>통산 시즌 기록 요약</span>
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>시즌</th>
                <th>소속팀</th>
                <th>경기</th>
                <th>득점</th>
                <th>도움</th>
                <th>평점</th>
              </tr>
            </thead>
            <tbody>
    `;
    
    // Loop through all offline seasons
    const demoData = PLAYERS_DICT.demoPlayers[player.id];
    Object.keys(demoData.seasons).sort((a,b) => b-a).forEach(sYear => {
      const sStats = demoData.seasons[sYear];
      const sum = calculateSummaryStats(sStats);
      
      statsHTML += `
        <tr>
          <td><strong>${sYear}/${parseInt(sYear)+1}</strong></td>
          <td>
            <img src="${sStats[0].team.logo}" alt="" class="table-team-logo" referrerpolicy="no-referrer">
            ${sStats[0].team.name}
          </td>
          <td>${sum.appearances}</td>
          <td>${sum.goals}</td>
          <td>${sum.assists}</td>
          <td><span class="${sum.rating >= 7.5 ? 'rating-high' : 'rating-mid'}">${sum.rating}</span></td>
        </tr>
      `;
    });
    
    statsHTML += `
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
  
  elements.playerStatsCard.innerHTML = statsHTML;
  
  // Attach select change listener
  document.getElementById('single-season-select').addEventListener('change', async (e) => {
    const selectedYr = parseInt(e.target.value);
    pData.currentSeason = selectedYr;
    
    // Check if stats are loaded
    if (!pData.loadedSeasons[selectedYr]) {
      try {
        showLoadingState();
        const freshStats = await fetchPlayerStats(player.id, selectedYr);
        pData.loadedSeasons[selectedYr] = freshStats;
      } catch(err) {
        alert(err.message);
      }
    }
    
    renderSinglePlayerView();
  });
  
  // Attach "Load All Seasons" for API Mode
  const loadAllBtn = document.getElementById('btn-load-all-seasons');
  if (loadAllBtn) {
    loadAllBtn.addEventListener('click', async () => {
      loadAllBtn.disabled = true;
      loadAllBtn.textContent = '불러오는 중...';
      
      try {
        const bodyEl = document.getElementById('all-career-table-body');
        bodyEl.innerHTML = '';
        
        // Loop through all seasons and load them
        for (const sYear of pData.seasons) {
          let sStats = null;
          try {
            sStats = await fetchPlayerStats(player.id, sYear);
          } catch(e) {
            // Skip seasons with error
            continue;
          }
          
          const sum = calculateSummaryStats(sStats);
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><strong>${sYear}/${sYear+1}</strong></td>
            <td>
              <img src="${sStats[0].team.logo}" alt="" class="table-team-logo" referrerpolicy="no-referrer">
              ${sStats[0].team.name}
            </td>
            <td>${sum.appearances}</td>
            <td>${sum.goals}</td>
            <td>${sum.assists}</td>
            <td><span class="${sum.rating >= 7.5 ? 'rating-high' : 'rating-mid'}">${sum.rating}</span></td>
          `;
          bodyEl.appendChild(tr);
        }
        
        document.getElementById('all-seasons-container').classList.remove('hidden');
        loadAllBtn.style.display = 'none';
        
      } catch(err) {
        alert(`전체 시즌 조회 실패: ${err.message}`);
        loadAllBtn.disabled = false;
        loadAllBtn.textContent = '전체 시즌 커리어 테이블 조회하기';
      }
    });
  }
}

// Calculate sum/average from multiple league/cup statistics records
function calculateSummaryStats(statsList) {
  const result = {
    appearances: 0,
    goals: 0,
    assists: 0,
    rating: '0.00',
    position: 'Unknown'
  };
  
  if (!statsList || statsList.length === 0) return result;
  
  let ratingSum = 0;
  let ratingCount = 0;
  
  statsList.forEach(item => {
    result.appearances += (item.games.appearances || 0);
    result.goals += (item.goals.total || 0);
    result.assists += (item.goals.assists || 0);
    
    if (item.games.position) {
      result.position = item.games.position;
    }
    
    const itemRating = parseFloat(item.games.rating);
    if (!isNaN(itemRating) && itemRating > 0) {
      // Weight rating by appearances to get a more accurate season rating
      const apps = item.games.appearances || 1;
      ratingSum += (itemRating * apps);
      ratingCount += apps;
    }
  });
  
  if (ratingCount > 0) {
    result.rating = (ratingSum / ratingCount).toFixed(2);
  } else {
    result.rating = '-';
  }
  
  return result;
}

// Helper to translate positions to Korean
function translatePosition(pos) {
  if (!pos) return '기타';
  switch (pos.toLowerCase()) {
    case 'attacker':
    case 'forward':
      return '공격수 (FW)';
    case 'midfielder':
      return '미드필더 (MF)';
    case 'defender':
      return '수비수 (DF)';
    case 'goalkeeper':
      return '골키퍼 (GK)';
    default:
      return pos;
  }
}

// ==========================================
// Comparison Feature Logic
// ==========================================

function addPlayerToComparison(player, seasons, currentSeason, statsList) {
  // Check if player is already added
  if (appState.comparedPlayers.some(p => p.player.id === player.id)) {
    alert('이미 비교 목록에 추가된 선수입니다.');
    return;
  }
  
  // Limit to 3 players
  if (appState.comparedPlayers.length >= 3) {
    alert('비교 선수는 최대 3명까지만 추가할 수 있습니다. 기존 선수를 삭제하고 추가해 주세요.');
    return;
  }
  
  const summary = calculateSummaryStats(statsList);
  
  appState.comparedPlayers.push({
    player: player,
    seasons: seasons,
    selectedSeason: currentSeason,
    selectedSeasonStats: summary,
    rawStats: statsList
  });
  
  // Render compare views
  renderCompareView();
  
  // Switch to compare tab automatically to show results
  elements.tabs.forEach(t => {
    if (t.dataset.tab === 'compare') {
      t.click();
    }
  });
}

// Render TAB 2 (Player Comparison Dashboard)
function renderCompareView() {
  const list = appState.comparedPlayers;
  
  // 1. Update upper slots list
  elements.compareSlots.forEach((slot, idx) => {
    const playerItem = list[idx];
    if (playerItem) {
      slot.classList.add('active');
      slot.innerHTML = `
        <span class="slot-name">🏃 ${playerItem.player.name}</span>
        <button class="btn-remove-slot" data-idx="${idx}">&times;</button>
      `;
      
      // Delete listener
      slot.querySelector('.btn-remove-slot').addEventListener('click', (e) => {
        const removeIdx = parseInt(e.target.dataset.idx);
        appState.comparedPlayers.splice(removeIdx, 1);
        renderCompareView();
      });
    } else {
      slot.classList.remove('active');
      slot.innerHTML = `<span class="placeholder">+ 선수 추가 가능</span>`;
    }
  });
  
  // 2. Toggle empty state visibility
  if (list.length === 0) {
    elements.compareResultsSection.classList.add('hidden');
    elements.compareEmptyState.classList.remove('hidden');
    return;
  }
  
  elements.compareEmptyState.classList.add('hidden');
  elements.compareResultsSection.classList.remove('hidden');
  
  // 3. Render Columns of Slider (Player Overview & Season Selectors)
  elements.compareCardsSlider.innerHTML = '';
  
  list.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'compare-card card';
    card.setAttribute('data-idx', idx);
    
    const seasonOptions = item.seasons.map(s => 
      `<option value="${s}" ${s === item.selectedSeason ? 'selected' : ''}>${s}/${s+1}</option>`
    ).join('');
    
    card.innerHTML = `
      <div class="compare-card-header">
        <img src="${item.player.photo || 'https://media.api-sports.io/football/players/empty.png'}" alt="" class="compare-card-photo" referrerpolicy="no-referrer" onerror="this.src='https://media.api-sports.io/football/players/empty.png'">
        <div class="compare-card-meta">
          <h4>${item.player.firstname} ${item.player.lastname}</h4>
          <span class="team">${item.player.nationality}</span>
        </div>
      </div>
      <div class="compare-season-selector">
        <span>비교 시즌</span>
        <select class="season-select compare-season-select" data-idx="${idx}">
          ${seasonOptions}
        </select>
      </div>
    `;
    
    // Attach listener to dropdown
    card.querySelector('.compare-season-select').addEventListener('change', async (e) => {
      const selectedYr = parseInt(e.target.value);
      const playerIdx = parseInt(e.target.dataset.idx);
      const targetItem = appState.comparedPlayers[playerIdx];
      
      targetItem.selectedSeason = selectedYr;
      
      try {
        // Fetch new stats
        const freshStats = await fetchPlayerStats(targetItem.player.id, selectedYr);
        targetItem.selectedSeasonStats = calculateSummaryStats(freshStats);
        targetItem.rawStats = freshStats;
        
        // Re-render
        renderCompareView();
      } catch(err) {
        alert(err.message);
      }
    });
    
    elements.compareCardsSlider.appendChild(card);
  });
  
  // 4. Render Table Comparison metrics
  renderCompareTable();
  
  // 5. Render Comparison Chart
  renderCompareChart();
}

// Render Metric Side-by-side Table
function renderCompareTable() {
  const list = appState.comparedPlayers;
  const tbody = elements.comparisonMetricTable.querySelector('tbody');
  tbody.innerHTML = '';
  
  // Set headers
  elements.comparisonMetricTable.querySelectorAll('.player-col-header').forEach((th, idx) => {
    if (list[idx]) {
      th.textContent = list[idx].player.name;
    } else {
      th.textContent = '-';
    }
  });
  
  const metrics = [
    { key: 'appearances', label: '🏟️ 출장 경기수', type: 'high' },
    { key: 'goals', label: '⚽ 득점 (Goals)', type: 'high' },
    { key: 'assists', label: '🎯 도움 (Assists)', type: 'high' },
    { key: 'yellow', label: '🟨 경고 카드', type: 'low' },
    { key: 'red', label: '🟥 퇴장 카드', type: 'low' },
    { key: 'rating', label: '⭐ 시즌 평균 평점', type: 'high' }
  ];
  
  metrics.forEach(m => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="metric-label-col">${m.label}</td>`;
    
    // Get values
    const vals = list.map(item => {
      if (m.key === 'yellow') return item.rawStats.reduce((sum, s) => sum + (s.cards.yellow || 0), 0);
      if (m.key === 'red') return item.rawStats.reduce((sum, s) => sum + (s.cards.red || 0), 0);
      return item.selectedSeasonStats[m.key];
    });
    
    // Determine winner (highest for high type, lowest for low type, skip cards if zero)
    let bestValIndex = -1;
    let bestVal = m.type === 'high' ? -1 : 9999;
    
    vals.forEach((v, idx) => {
      const floatVal = parseFloat(v);
      if (isNaN(floatVal)) return;
      
      if (m.type === 'high') {
        if (floatVal > bestVal) {
          bestVal = floatVal;
          bestValIndex = idx;
        }
      } else {
        // For card violations, lower is better. Only check if there's comparison.
        if (floatVal < bestVal) {
          bestVal = floatVal;
          bestValIndex = idx;
        }
      }
    });
    
    // Render columns
    for (let i = 0; i < 3; i++) {
      if (list[i]) {
        let val = vals[i];
        let isWinner = (i === bestValIndex);
        
        // Formatting ratings
        if (m.key === 'rating' && typeof val === 'number') {
          val = val.toFixed(2);
        }
        
        tr.innerHTML += `<td class="player-val-col ${isWinner ? 'winner-val' : ''}">${val} ${isWinner ? '👑' : ''}</td>`;
      } else {
        tr.innerHTML += `<td class="player-val-col">-</td>`;
      }
    }
    
    tbody.appendChild(tr);
  });
}

// Render Chart.js comparison
let comparisonChart = null;
function renderCompareChart() {
  const list = appState.comparedPlayers;
  const ctx = document.getElementById('comparison-chart').getContext('2d');
  
  if (comparisonChart) {
    comparisonChart.destroy();
  }
  
  const labels = ['출전 수', '득점 (Goals)', '도움 (Assists)', '경고', '퇴장', '평점 (x10)'];
  
  const colorPalette = [
    { border: '#00f2fe', bg: 'rgba(0, 242, 254, 0.35)' },
    { border: '#a855f7', bg: 'rgba(168, 85, 247, 0.35)' },
    { border: '#f43f5e', bg: 'rgba(244, 63, 94, 0.35)' }
  ];
  
  const datasets = list.map((item, idx) => {
    const stats = item.selectedSeasonStats;
    const yCards = item.rawStats.reduce((sum, s) => sum + (s.cards.yellow || 0), 0);
    const rCards = item.rawStats.reduce((sum, s) => sum + (s.cards.red || 0), 0);
    
    const ratingValue = parseFloat(stats.rating || 0) * 10;
    
    return {
      label: `${item.player.name} (${item.selectedSeason})`,
      data: [
        stats.appearances || 0,
        stats.goals || 0,
        stats.assists || 0,
        yCards,
        rCards,
        ratingValue > 0 ? ratingValue : 0
      ],
      backgroundColor: colorPalette[idx].bg,
      borderColor: colorPalette[idx].border,
      borderWidth: 2,
      borderRadius: 4
    };
  });
  
  comparisonChart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#f8fafc', font: { family: 'Inter', weight: '600' } }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              let label = context.dataset.label || '';
              if (label) label += ': ';
              let val = context.raw;
              if (context.dataIndex === 5) {
                val = (val / 10).toFixed(2);
              }
              label += val;
              return label;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#94a3b8', font: { family: 'Inter' } }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#94a3b8', font: { family: 'Inter' } },
          suggestedMax: 40
        }
      }
    }
  });
}

// ==========================================
// Recent Search History Management
// ==========================================

function saveToHistory(id, name) {
  // Remove if exists
  appState.recentSearches = appState.recentSearches.filter(item => item.id !== id);
  
  // Insert at front
  appState.recentSearches.unshift({ id, name });
  
  // Keep max 5
  if (appState.recentSearches.length > 5) {
    appState.recentSearches.pop();
  }
  
  localStorage.setItem('soccer_search_history', JSON.stringify(appState.recentSearches));
  renderRecentSearches();
}

function renderRecentSearches() {
  elements.recentSearchPills.innerHTML = '';
  
  if (appState.recentSearches.length === 0) {
    elements.recentSearchPills.innerHTML = `<span class="no-history">검색 기록이 없습니다.</span>`;
    return;
  }
  
  appState.recentSearches.forEach(item => {
    const pill = document.createElement('span');
    pill.className = 'history-pill';
    pill.innerHTML = `
      <span>🏃 ${item.name}</span>
      <span class="pill-delete" data-id="${item.id}">&times;</span>
    `;
    
    // Click pill to load
    pill.addEventListener('click', (e) => {
      if (e.target.classList.contains('pill-delete')) {
        e.stopPropagation();
        deleteHistoryItem(item.id);
        return;
      }
      
      const matchType = appState.mode === 'demo' ? 'demo' : 'api';
      loadAndDisplayPlayer(item.id, { id: item.id, firstname: '', lastname: item.name });
    });
    
    elements.recentSearchPills.appendChild(pill);
  });
}

function deleteHistoryItem(id) {
  appState.recentSearches = appState.recentSearches.filter(item => item.id !== id);
  localStorage.setItem('soccer_search_history', JSON.stringify(appState.recentSearches));
  renderRecentSearches();
}
