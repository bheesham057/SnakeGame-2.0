(() => {
    'use strict';

    const STORAGE_KEY = 'snakemania-arcade-v2';
    const DEFAULT_DATA = {
        profileName: 'Player one',
        theme: 'dark',
        boardSize: 20,
        speed: 9,
        controls: 'both',
        animation: 'on',
        quality: 'high',
        map: 'aurora',
        skin: '#55edb1',
        musicVolume: 35,
        restoreMusicVolume: 35,
        sfxVolume: 55,
        musicTrack: 0,
        musicEnabled: false,
        bestScore: 0,
        gamesPlayed: 0,
        coins: 0,
        totalFood: 0,
        leaderboard: [],
        achievements: [],
        replay: null,
        daily: { date: '', score: 0, claimed: false }
    };
    const TRACKS = [
        { title: 'Pixel Drift', artist: 'SnackGame original', file: 'assets/audio/pixel-drift.wav' },
        { title: 'Neon Afterglow', artist: 'SnackGame original', file: 'assets/audio/neon-afterglow.wav' },
        { title: 'Midnight Circuit', artist: 'SnackGame original', file: 'assets/audio/midnight-circuit.wav' },
        { title: 'Mint Condition', artist: 'SnackGame original', file: 'assets/audio/mint-condition.wav' },
        { title: 'Last Life', artist: 'SnackGame original', file: 'assets/audio/last-life.wav' }
    ];
    const MODES = {
        classic: { label: 'CLASSIC RUN', name: 'Classic' },
        endless: { label: 'ENDLESS RUN', name: 'Endless' },
        survival: { label: 'SURVIVAL RUN', name: 'Survival' },
        timeattack: { label: 'TIME ATTACK', name: 'Time attack' },
        ai: { label: 'AI RACE', name: 'AI snake' },
        versus: { label: 'LOCAL VERSUS', name: '2-player' }
    };
    const ACHIEVEMENTS = [
        { id: 'first-bite', title: 'First bite', description: 'Eat your first snack.', test: data => data.totalFood >= 1 },
        { id: 'century', title: 'Century club', description: 'Score 100 points in one run.', test: (data, run) => run.score >= 100 },
        { id: 'classic-pro', title: 'Classic pro', description: 'Set a 100-point Classic score.', test: (data, run) => run.mode === 'classic' && run.score >= 100 },
        { id: 'regular', title: 'Regular player', description: 'Play 10 games.', test: data => data.gamesPlayed >= 10 },
        { id: 'versus-winner', title: 'Friendly rivalry', description: 'Win a local 2-player game.', test: (data, run) => run.mode === 'versus' && run.score > run.opponentScore },
        { id: 'big-appetite', title: 'Big appetite', description: 'Eat 50 snacks across all runs.', test: data => data.totalFood >= 50 }
    ];
    const DIRECTIONS = {
        up: { x: 0, y: -1, key: 'ArrowUp' },
        down: { x: 0, y: 1, key: 'ArrowDown' },
        left: { x: -1, y: 0, key: 'ArrowLeft' },
        right: { x: 1, y: 0, key: 'ArrowRight' }
    };
    const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
    const KEY_TO_DIRECTION = {
        ArrowUp: ['up', 1], w: ['up', 1], W: ['up', 1],
        ArrowDown: ['down', 1], s: ['down', 1], S: ['down', 1],
        ArrowLeft: ['left', 1], a: ['left', 1], A: ['left', 1],
        ArrowRight: ['right', 1], d: ['right', 1], D: ['right', 1]
    };
    const PLAYER_TWO_DIRECTIONS = { w: 'up', s: 'down', a: 'left', d: 'right' };
    const PLAYER_TWO_KEYS = new Set(['w', 'a', 's', 'd', 'W', 'A', 'S', 'D']);
    const MAX_REPLAY_STEPS = 12000;
    const CHALLENGE_DATE_FORMATTER = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
    const SOUND_SETTINGS = {
        click: [480, 0.045, 'sine'],
        food: [720, 0.11, 'sine'],
        bonus: [1040, 0.2, 'triangle'],
        coin: [880, 0.12, 'triangle'],
        collision: [145, 0.32, 'sawtooth'],
        achievement: [620, 0.4, 'sine']
    };
    const $ = selector => document.querySelector(selector);
    const $$ = selector => [...document.querySelectorAll(selector)];

    function freshData() {
        return {
            ...DEFAULT_DATA,
            leaderboard: [],
            achievements: [],
            daily: { ...DEFAULT_DATA.daily }
        };
    }

    function readLegacyBestScore() {
        const stored = localStorage.getItem('hiscore');
        if (!stored) return 0;
        try {
            const score = Number(JSON.parse(stored));
            return Number.isFinite(score) && score >= 0 ? score : 0;
        } catch (error) {
            console.error('Could not migrate the previous high score.', error);
            return 0;
        }
    }

    function loadData() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) {
                const migrated = freshData();
                migrated.bestScore = readLegacyBestScore();
                return migrated;
            }
            const parsed = JSON.parse(stored);
            return {
                ...DEFAULT_DATA,
                ...parsed,
                bestScore: typeof parsed.bestScore === 'number' && parsed.bestScore >= 0
                    ? parsed.bestScore
                    : readLegacyBestScore(),
                daily: { ...DEFAULT_DATA.daily, ...(parsed.daily || {}) },
                leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
                achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
                replay: parsed.replay && Array.isArray(parsed.replay.inputs) && Array.isArray(parsed.replay.foods)
                    ? parsed.replay
                    : null
            };
        } catch (error) {
            console.error('Could not load saved arcade data.', error);
            return freshData();
        }
    }

    function renderAchievements() {
        const list = $('#achievementsList');
        if (!list) return;
        list.replaceChildren();
        ACHIEVEMENTS.forEach(achievement => {
            const unlocked = data.achievements.includes(achievement.id);
            const row = document.createElement('div');
            row.className = `achievement-row${unlocked ? ' unlocked' : ''}`;
            row.innerHTML = `<span class="achievement-badge"><svg class="icon"><use href="#i-${unlocked ? 'medal' : 'lock'}"></use></svg></span><span><strong></strong><small></small></span><span class="achievement-status">${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>`;
            row.querySelector('strong').textContent = achievement.title;
            row.querySelector('small').textContent = achievement.description;
            list.append(row);
        });
    }

    let data = loadData();
    let state = null;
    let lastReplay = data.replay;
    let frameId = 0;
    let lastFrameTime = 0;
    let accumulator = 0;
    let currentAudio = null;
    let audioContext = null;
    let lastMusicVolume = data.restoreMusicVolume || data.musicVolume || 35;
    const entityElements = new Map();
    const movementKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D']);

    function saveData() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.error('Could not save arcade data.', error);
            toast('Your browser could not save this update.', 'error');
        }
    }

    function toast(message, type = 'success') {
        const element = document.createElement('div');
        element.className = `toast${type === 'error' ? ' error' : ''}`;
        element.innerHTML = `<svg class="icon"><use href="#${type === 'error' ? 'i-info' : 'i-check'}"></use></svg><span></span>`;
        element.querySelector('span').textContent = message;
        $('#toastRegion').append(element);
        window.setTimeout(() => element.remove(), 3400);
    }

    function sound(kind) {
        if (!data.sfxVolume) return;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioContext) audioContext = new AudioContextClass();
        if (audioContext.state === 'suspended') audioContext.resume();
        const now = audioContext.currentTime;
        const [frequency, duration, type] = SOUND_SETTINGS[kind] || SOUND_SETTINGS.click;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now);
        if (kind === 'bonus' || kind === 'achievement') oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.45, now + duration);
        gain.gain.setValueAtTime(Math.max(.001, data.sfxVolume / 100 * .14), now);
        gain.gain.exponentialRampToValueAtTime(.001, now + duration);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(now);
        oscillator.stop(now + duration);
        if (kind === 'achievement') {
            window.setTimeout(() => sound('bonus'), 130);
            window.setTimeout(() => sound('food'), 260);
        }
    }

    function updateProfile() {
        const name = data.profileName.trim() || DEFAULT_DATA.profileName;
        $('#playerName').textContent = name;
        $('#playerAvatar').textContent = [...name][0] || 'P';
        $('#playerLevel').textContent = `LVL ${String(Math.min(99, 1 + Math.floor(data.totalFood / 10))).padStart(2, '0')}`;
        $('#bestScore').textContent = String(data.bestScore);
        $('#bestInGame').textContent = String(data.bestScore).padStart(3, '0');
        $('#gamesPlayed').textContent = String(data.gamesPlayed);
        $('#coinCount').textContent = String(data.coins);
        $('#achievementCount').innerHTML = `${data.achievements.length}<span class="stat-total"> / ${ACHIEVEMENTS.length}</span>`;
        $('#nameInput').value = name;
        renderLeaderboard();
        renderAchievements();
        renderChallenge();
    }

    function updateSettingsUI() {
        document.body.dataset.theme = data.theme;
        document.body.dataset.map = data.map;
        document.body.dataset.animation = data.animation;
        document.body.dataset.quality = data.quality;
        document.documentElement.style.setProperty('--snake', data.skin);
        $('#themeSelect').value = data.theme;
        $('#boardSizeSelect').value = String(data.boardSize);
        $('#speedSelect').value = String(data.speed);
        $('#speedValue').textContent = String(data.speed);
        $('#controlSelect').value = data.controls;
        $('#animationSelect').value = data.animation;
        $('#qualitySelect').value = data.quality;
        $('#mapSelect').value = data.map;
        $('#musicVolume').value = String(data.musicVolume);
        $('#musicVolumeSetting').value = String(data.musicVolume);
        $('#sfxVolume').value = String(data.sfxVolume);
        $$('.skin-swatch').forEach(button => button.classList.toggle('active', button.dataset.skin === data.skin));
        document.body.dataset.controls = data.controls;
        $('#board').style.setProperty('--board-size', state?.size || data.boardSize);
        if (currentAudio) currentAudio.volume = data.musicVolume / 100;
    }

    function renderLeaderboard() {
        const list = $('#leaderboardList');
        list.replaceChildren();
        if (!data.leaderboard.length) {
            const empty = document.createElement('li');
            empty.className = 'empty-leaderboard';
            empty.innerHTML = '<span class="rank">—</span><span>Your first high score is waiting</span><span class="leaderboard-score">···</span>';
            list.append(empty);
            return;
        }
        data.leaderboard.slice(0, 10).forEach((entry, index) => {
            const item = document.createElement('li');
            if (entry.name === data.profileName) item.className = 'current-player';
            const rank = document.createElement('span');
            rank.className = 'rank';
            rank.textContent = `#${index + 1}`;
            const name = document.createElement('span');
            name.className = 'leaderboard-name';
            name.textContent = entry.name;
            name.title = `${entry.name} · ${MODES[entry.mode]?.name || 'Classic'}`;
            const score = document.createElement('strong');
            score.className = 'leaderboard-score';
            score.textContent = String(entry.score);
            item.append(rank, name, score);
            list.append(item);
        });
    }

    function todayKey() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function renderChallenge() {
        const today = todayKey();
        if (data.daily.date !== today) data.daily = { date: today, score: 0, claimed: false };
        const target = 50;
        const activeRunScore = state?.status === 'playing' && !state.replaying ? state.score : 0;
        const progress = Math.min(target, data.daily.score + activeRunScore);
        $('#challengeDate').textContent = CHALLENGE_DATE_FORMATTER.format(new Date());
        $('#challengeProgress').textContent = `${progress} / ${target}`;
        $('#challengeProgressBar').style.width = `${progress / target * 100}%`;
        if (data.daily.claimed) {
            $('#challengeTitle').textContent = 'Daily challenge complete!';
            $('#challengeDescription').textContent = 'Come back tomorrow for a fresh challenge.';
        } else {
            $('#challengeTitle').textContent = 'Snack-sized champion';
            $('#challengeDescription').textContent = 'Score 50 points in any mode today.';
        }
    }

    function createSnake(size, x, y, direction = 'right', length = 3) {
        const vector = DIRECTIONS[direction];
        return Array.from({ length }, (_, index) => ({
            x: x - vector.x * index,
            y: y - vector.y * index
        }));
    }

    function startGame(replay = false) {
        if (replay && !lastReplay) return;
        if (state?.status === 'playing') finishGame('restart');
        const mode = replay ? lastReplay.mode : state?.mode || 'classic';
        const size = replay ? lastReplay.size : Number(data.boardSize);
        const middle = Math.ceil(size / 2);
        const start = createSnake(size, middle, middle);
        state = {
            mode,
            size,
            speed: replay ? lastReplay.speed : data.speed,
            status: 'playing',
            snake: start,
            direction: 'right',
            queuedDirection: 'right',
            score: 0,
            opponentScore: 0,
            opponentSnake: mode === 'versus' ? createSnake(size, middle, size - 3) : mode === 'ai' ? createSnake(size, 3, Math.min(size - 2, middle + 4)) : [],
            opponentDirection: 'right',
            obstacles: [],
            initialObstacles: [],
            obstacleWaves: [],
            obstacleWaveIndex: 0,
            food: null,
            foodSequence: [],
            foodIndex: 0,
            bonusTicks: 0,
            elapsed: 0,
            remaining: mode === 'timeattack' ? 60 : null,
            tickCount: 0,
            runCoins: 0,
            foodEaten: 0,
            history: [],
            opponentHistory: [],
            replayAvailable: !replay,
            replaying: replay,
            replayData: replay ? lastReplay : null,
            replayIndex: 0,
            lastScore: 0,
            lastOpponentScore: 0,
            lastTimerSecond: null
        };
        if (replay && mode === 'survival') {
            state.obstacles = lastReplay.initialObstacles.map(point => ({ ...point }));
        } else if (mode === 'survival') {
            placeObstacles(Math.min(10, Math.floor(size / 2)));
        }
        $$('.mode-option').forEach(button => {
            const selected = button.dataset.mode === mode;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        state.initialObstacles = state.obstacles.map(point => ({ ...point }));
        state.food = nextFood();
        if (!state.food) return finishGame('win');
        accumulator = 0;
        lastFrameTime = 0;
        $('#boardEntities').replaceChildren();
        entityElements.clear();
        $('#board').style.setProperty('--board-size', size);
        $('#opponentScoreWrap').hidden = !['ai', 'versus'].includes(mode);
        $('#opponentLabel').textContent = mode === 'ai' ? 'AI SNAKE' : 'PLAYER 2';
        $('#opponentScore').textContent = '000';
        $('#scoreValue').textContent = '000';
        $('#timerLabel').textContent = mode === 'timeattack' ? '01:00' : '00:00';
        $('#modeLabel').textContent = MODES[mode].label;
        $('#gameOverlay').classList.remove('visible');
        $('#pauseButton').disabled = false;
        $('#pauseButton').innerHTML = '<svg class="icon"><use href="#i-pause"></use></svg><span>Pause</span>';
        $('#replayButton').disabled = !lastReplay;
        renderGame();
        renderChallenge();
        if (!replay) toast(`${MODES[mode].name} run started. Good luck!`);
        if (data.musicEnabled && !currentAudio) playMusic();
        if (!frameId) frameId = window.requestAnimationFrame(gameFrame);
    }

    function placeObstacles(count) {
        const margin = 3;
        for (let index = 0; index < count; index += 1) {
            let candidate;
            let attempts = 0;
            do {
                candidate = { x: 1 + Math.floor(Math.random() * state.size), y: 1 + Math.floor(Math.random() * state.size) };
                attempts += 1;
            } while (attempts < 120 && (
                isNearStart(candidate)
                || state.obstacles.some(item => samePoint(item, candidate))
                || state.snake.some(item => samePoint(item, candidate))
                || state.opponentSnake.some(item => samePoint(item, candidate))
                || samePoint(state.food, candidate)
            ));
            if (attempts < 120 && !isNearStart(candidate, margin)) state.obstacles.push(candidate);
        }
        return state.obstacles.slice(-count).map(point => ({ ...point }));
    }

    function isNearStart(point, margin = 4) {
        const center = Math.ceil(state.size / 2);
        return Math.abs(point.x - center) <= margin && Math.abs(point.y - center) <= margin;
    }

    function spawnFood() {
        const occupied = new Set();
        [...state.snake, ...state.opponentSnake, ...state.obstacles].forEach(point => occupied.add(`${point.x},${point.y}`));
        const available = [];
        for (let y = 1; y <= state.size; y += 1) {
            for (let x = 1; x <= state.size; x += 1) {
                if (!occupied.has(`${x},${y}`)) available.push({ x, y });
            }
        }
        if (!available.length) return null;
        const point = available[Math.floor(Math.random() * available.length)];
        const roll = Math.random();
        const type = roll < .08 ? 'bonus' : roll < .2 ? 'coin' : 'normal';
        return { ...point, type, ticksLeft: type === 'normal' ? Infinity : state.speed * 8 };
    }

    function nextFood(forceType = null) {
        let food;
        if (state.replaying) {
            const recorded = state.replayData.foods[state.foodIndex];
            state.foodIndex += 1;
            food = recorded
                ? { ...recorded, ticksLeft: recorded.type === 'normal' ? Infinity : state.speed * 8 }
                : spawnFood();
        } else {
            food = spawnFood();
            if (food && state.replayAvailable) state.foodSequence.push({ x: food.x, y: food.y, type: food.type });
        }
        if (!food || !forceType) return food;
        return { ...food, type: forceType, ticksLeft: forceType === 'normal' ? Infinity : state.speed * 8 };
    }

    function gameFrame(timestamp) {
        if (!state || state.status !== 'playing') {
            frameId = 0;
            return;
        }
        frameId = window.requestAnimationFrame(gameFrame);
        if (!lastFrameTime) lastFrameTime = timestamp;
        const delta = Math.min(100, timestamp - lastFrameTime);
        lastFrameTime = timestamp;
        state.elapsed += delta / 1000;
        if (state.mode === 'timeattack') {
            state.remaining = Math.max(0, 60 - state.elapsed);
            updateTimer();
            if (state.remaining <= 0) {
                finishGame('time');
                return;
            }
        } else {
            updateTimer();
        }
        accumulator += delta;
        const interval = 1000 / Math.min(20, state.speed + Math.floor(state.score / 60));
        while (accumulator >= interval && state.status === 'playing') {
            accumulator -= interval;
            tick();
        }
    }

    function updateTimer() {
        const seconds = state.mode === 'timeattack' ? Math.ceil(state.remaining) : Math.floor(state.elapsed);
        if (seconds === state.lastTimerSecond) return;
        state.lastTimerSecond = seconds;
        $('#timerLabel').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    }

    function setDirection(name, player = 1) {
        if (!state || state.status === 'over' || state.replaying) return;
        if (state.status === 'idle') startGame();
        if (state.status !== 'playing') return;
        const snake = player === 2 ? state.opponentSnake : state.snake;
        if (!snake.length) return;
        const current = player === 2 ? state.opponentDirection : state.direction;
        if (name === OPPOSITE[current]) return;
        if (player === 1) state.queuedDirection = name;
        else state.queuedOpponentDirection = name;
    }

    function tick() {
        state.tickCount += 1;
        if (state.replaying) {
            const replayStep = state.replayData.inputs[state.replayIndex];
            if (replayStep) state.queuedDirection = replayStep;
            const opponentStep = state.replayData.opponentInputs?.[state.replayIndex];
            if (opponentStep) state.queuedOpponentDirection = opponentStep;
            state.replayIndex += 1;
        }
        if (state.queuedDirection !== OPPOSITE[state.direction]) state.direction = state.queuedDirection;
        if (state.mode === 'versus' && state.queuedOpponentDirection && state.queuedOpponentDirection !== OPPOSITE[state.opponentDirection]) {
            state.opponentDirection = state.queuedOpponentDirection;
        }
        if (!state.replaying) {
            if (state.history.length < MAX_REPLAY_STEPS) {
                state.history.push(state.direction);
                if (state.mode === 'versus') state.opponentHistory.push(state.opponentDirection);
            } else {
                state.replayAvailable = false;
                state.history.length = 0;
                state.opponentHistory.length = 0;
                state.foodSequence.length = 0;
                state.obstacleWaves.length = 0;
            }
        }
        if (state.food?.type !== 'normal' && state.food) {
            state.food.ticksLeft -= 1;
            if (state.food.ticksLeft <= 0) {
                state.food = nextFood('normal');
            }
        }
        const human = moveSnake(state.snake, state.direction, state.food);
        let opponent = null;
        if (state.mode === 'versus') opponent = moveSnake(state.opponentSnake, state.opponentDirection, state.food, 'opponent');
        if (state.mode === 'ai') {
            const aiDirection = findBotDirection();
            if (aiDirection) state.opponentDirection = aiDirection;
            opponent = moveSnake(state.opponentSnake, state.opponentDirection, state.food, 'opponent');
        }
        const humanCrash = hasCrashed(human);
        let opponentCrash = opponent && hasCrashed(opponent);
        const humanAte = samePoint(human[0], state.food);
        const opponentAte = samePoint(opponent?.[0], state.food);
        if (!humanCrash && opponent && headsCollide(human, opponent)) {
            if (state.mode === 'versus') {
                finishGame('collision');
                return;
            }
            opponentCrash = true;
        }
        if (!humanCrash && opponent && !opponentCrash && hitsBody(human[0], opponent.slice(1))) {
            if (state.mode === 'versus') {
                finishGame('collision');
                return;
            }
            opponentCrash = true;
        }
        if (!humanCrash && opponent && !opponentCrash && hitsBody(opponent[0], human.slice(1))) {
            if (state.mode === 'versus') {
                finishGame('collision');
                return;
            }
            opponentCrash = true;
        }
        if (humanCrash) {
            finishGame('collision');
            return;
        }
        state.snake = human;
        if (opponent && !opponentCrash) state.opponentSnake = opponent;
        else if (opponentCrash && state.mode === 'ai') {
            state.opponentSnake = [];
            toast('The AI wiped out. The snacks are all yours!');
        }
        if (opponent && !opponentCrash && opponentAte && !humanAte) eatFood(true);
        else if (humanAte) eatFood(false);
        if (state.mode === 'survival' && state.foodEaten > 0 && state.foodEaten % 5 === 0 && state.foodEaten !== state.lastObstacleScore) {
            state.lastObstacleScore = state.foodEaten;
            if (state.replaying) {
                state.obstacles.push(...(state.replayData.obstacleWaves[state.obstacleWaveIndex] || []));
                state.obstacleWaveIndex += 1;
            } else {
                const wave = placeObstacles(2);
                if (state.replayAvailable) state.obstacleWaves.push(wave);
            }
        }
        if (!state.food) state.food = nextFood();
        if (!state.food) {
            finishGame('win');
            return;
        }
        renderGame();
        if (state.score !== state.lastScore) {
            const scoreElement = $('#scoreValue');
            scoreElement.textContent = String(state.score).padStart(3, '0');
            state.lastScore = state.score;
            renderChallenge();
            if (data.animation === 'on' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && typeof scoreElement.animate === 'function') {
                const animation = scoreElement.animate(
                    [{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }],
                    { duration: 300, easing: 'ease-out' }
                );
                animation.onfinish = () => animation.cancel();
            }
        }
        if (state.opponentScore !== state.lastOpponentScore) {
            $('#opponentScore').textContent = String(state.opponentScore).padStart(3, '0');
            state.lastOpponentScore = state.opponentScore;
        }
    }

    function moveSnake(snake, direction, food) {
        if (!snake.length) return snake;
        const vector = DIRECTIONS[direction];
        const next = { x: snake[0].x + vector.x, y: snake[0].y + vector.y };
        const isEating = samePoint(next, food);
        const result = [next, ...snake];
        if (!isEating) result.pop();
        return result;
    }

    function hasCrashed(candidate) {
        if (!candidate.length) return true;
        const head = candidate[0];
        if (state.mode !== 'endless' && (head.x < 1 || head.x > state.size || head.y < 1 || head.y > state.size)) return true;
        if (state.mode === 'endless') {
            head.x = ((head.x - 1 + state.size) % state.size) + 1;
            head.y = ((head.y - 1 + state.size) % state.size) + 1;
        }
        if (candidate.slice(1).some(segment => samePoint(segment, head))) return true;
        if (state.obstacles.some(obstacle => samePoint(obstacle, head))) return true;
        return false;
    }

    function hitsBody(point, segments) {
        return segments.some(segment => samePoint(point, segment));
    }

    function headsCollide(first, second) {
        return samePoint(first[0], second[0]);
    }

    function samePoint(first, second) {
        return Boolean(first && second && first.x === second.x && first.y === second.y);
    }

    function eatFood(byOpponent) {
        const eaten = state.food;
        if (!eaten) return;
        const points = eaten.type === 'bonus' ? 30 : eaten.type === 'coin' ? 20 : 10;
        const coins = eaten.type === 'bonus' ? 5 : eaten.type === 'coin' ? 3 : 1;
        if (byOpponent) {
            state.opponentScore += points;
        } else {
            state.score += points;
            state.runCoins += coins;
            state.foodEaten += 1;
            if (!state.replaying) data.totalFood += 1;
            if (eaten.type === 'bonus') toast('Bonus bite! +30 points · +5 coins');
            else if (eaten.type === 'coin') toast('Coin snack! +20 points · +3 coins');
            sound(eaten.type === 'normal' ? 'food' : eaten.type);
            burstAt(eaten.x, eaten.y, eaten.type === 'bonus' ? '#ffd166' : data.skin);
            if (!state.replaying && data.daily.score + state.score >= 50 && !data.daily.claimed) completeChallenge();
        }
        state.food = null;
    }

    function findBotDirection() {
        if (!state.opponentSnake.length || !state.food) return null;
        const head = state.opponentSnake[0];
        const directions = Object.keys(DIRECTIONS);
        const blocked = new Set();
        [...state.snake, ...state.opponentSnake.slice(0, -1), ...state.obstacles].forEach(point => blocked.add(`${point.x},${point.y}`));
        const queue = [{ x: head.x, y: head.y, first: null }];
        const visited = new Set([`${head.x},${head.y}`]);
        let cursor = 0;
        while (cursor < queue.length) {
            const current = queue[cursor++];
            if (current.x === state.food.x && current.y === state.food.y) return current.first;
            for (const name of directions) {
                if (!current.first && name === OPPOSITE[state.opponentDirection]) continue;
                const vector = DIRECTIONS[name];
                let x = current.x + vector.x;
                let y = current.y + vector.y;
                if (state.mode === 'endless') {
                    x = ((x - 1 + state.size) % state.size) + 1;
                    y = ((y - 1 + state.size) % state.size) + 1;
                } else if (x < 1 || x > state.size || y < 1 || y > state.size) continue;
                const key = `${x},${y}`;
                if (visited.has(key) || blocked.has(key)) continue;
                visited.add(key);
                queue.push({ x, y, first: current.first || name });
            }
        }
        const safe = directions.find(name => {
            if (name === OPPOSITE[state.opponentDirection]) return false;
            const vector = DIRECTIONS[name];
            const x = head.x + vector.x;
            const y = head.y + vector.y;
            return x >= 1 && x <= state.size && y >= 1 && y <= state.size && !blocked.has(`${x},${y}`);
        });
        return safe || state.opponentDirection;
    }

    function renderGame() {
        const layer = $('#boardEntities');
        const activeKeys = new Set();
        const dimension = `${100 / state.size}%`;
        const add = (key, point, className) => {
            let element = entityElements.get(key);
            if (!element) {
                element = document.createElement('span');
                entityElements.set(key, element);
                element.style.width = dimension;
                element.style.height = dimension;
                layer.append(element);
            }
            const nextClassName = `entity ${className}`;
            if (element.className !== nextClassName) element.className = nextClassName;
            const transform = `translate3d(${(point.x - 1) * 100}%, ${(point.y - 1) * 100}%, 0)`;
            if (element.style.transform !== transform) element.style.transform = transform;
            activeKeys.add(key);
        };
        state.obstacles.forEach((point, index) => add(`obstacle-${index}`, point, 'obstacle'));
        state.snake.forEach((point, index) => add(`player-${index}`, point, `snake-segment${index === 0 ? ' is-head' : ''}`));
        if (state.mode === 'versus' || state.mode === 'ai') {
            state.opponentSnake.forEach((point, index) => add(`${state.mode}-opponent-${index}`, point, `snake-segment ${state.mode === 'ai' ? 'bot' : 'player-two'}${index === 0 ? ' is-head' : ''}`));
        }
        if (state.food) add('food', state.food, `food food-${state.food.type}`);
        entityElements.forEach((element, key) => {
            if (!activeKeys.has(key)) {
                element.remove();
                entityElements.delete(key);
            }
        });
    }

    function burstAt(x, y, color) {
        if (data.animation !== 'on' || data.quality === 'low') return;
        const layer = $('#particleLayer');
        const count = data.quality === 'high' ? 10 : 5;
        for (let index = 0; index < count; index += 1) {
            const particle = document.createElement('i');
            const angle = Math.PI * 2 * index / count;
            const distance = 12 + Math.random() * 22;
            particle.className = 'particle';
            particle.style.setProperty('--px', `${(x - .5) / state.size * 100}%`);
            particle.style.setProperty('--py', `${(y - .5) / state.size * 100}%`);
            particle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
            particle.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
            particle.style.setProperty('--particle-color', color);
            particle.addEventListener('animationend', () => particle.remove(), { once: true });
            layer.append(particle);
        }
    }

    function completeChallenge() {
        if (data.daily.claimed) return;
        data.daily.claimed = true;
        data.coins += 25;
        saveData();
        updateProfile();
        toast('Daily challenge complete! +25 coins');
        sound('achievement');
    }

    function finishGame(reason) {
        if (!state || state.status === 'over') return;
        const wasPlaying = state.status === 'playing';
        state.status = 'over';
        if (wasPlaying && reason !== 'restart' && !state.replaying) {
            data.gamesPlayed += 1;
            data.coins += state.runCoins;
            if (state.score > data.bestScore) data.bestScore = state.score;
            data.daily.score += state.score;
            if (state.replayAvailable && state.history.length) {
                const nextReplay = {
                    mode: state.mode,
                    size: state.size,
                    speed: state.speed,
                    inputs: [...state.history],
                    opponentInputs: [...state.opponentHistory],
                    foods: state.foodSequence.map(food => ({ ...food })),
                    initialObstacles: state.initialObstacles.map(point => ({ ...point })),
                    obstacleWaves: state.obstacleWaves.map(wave => wave.map(point => ({ ...point })))
                };
                lastReplay = nextReplay;
                data.replay = nextReplay;
            } else if (!state.replayAvailable) {
                toast('This long run exceeded the replay capture limit; your previous replay was kept.', 'error');
            }
            if (state.score > 0) {
                data.leaderboard.push({ name: data.profileName, score: state.score, mode: state.mode, date: Date.now() });
                if (state.mode === 'versus' && state.opponentScore > 0) data.leaderboard.push({ name: `${data.profileName} · P2`, score: state.opponentScore, mode: state.mode, date: Date.now() });
                data.leaderboard.sort((a, b) => b.score - a.score || a.date - b.date);
                data.leaderboard = data.leaderboard.slice(0, 10);
            }
            checkAchievements({ score: state.score, opponentScore: state.opponentScore, mode: state.mode });
            saveData();
            updateProfile();
        }
        $('#pauseButton').disabled = true;
        $('#replayButton').disabled = !lastReplay;
        const overlay = $('#gameOverlay');
        const title = $('#overlayTitle');
        const message = $('#overlayMessage');
        const eyebrow = $('#overlayEyebrow');
        const action = $('#overlayAction');
        const icon = overlay.querySelector('.overlay-icon use');
        if (reason === 'restart') return;
        if (reason === 'time') {
            eyebrow.textContent = 'TIME IS UP';
            title.textContent = state.score > 0 ? 'What a run.' : 'Time flies.';
            message.textContent = `You scored ${state.score} points and collected ${state.runCoins} coins.`;
        } else if (reason === 'win') {
            eyebrow.textContent = 'BOARD CLEARED';
            title.textContent = 'Incredible.';
            message.textContent = `You filled the board with ${state.score} points.`;
        } else {
            eyebrow.textContent = state.mode === 'versus' && state.opponentScore > state.score ? 'PLAYER 2 WINS' : 'RUN COMPLETE';
            title.textContent = state.mode === 'versus' && state.opponentScore > state.score ? 'Rematch?' : state.score > 0 ? 'Nice run.' : 'Game over.';
            message.textContent = state.mode === 'versus'
                ? `Player 1: ${state.score} · Player 2: ${state.opponentScore}. Ready for a rematch?`
                : `You scored ${state.score} points and collected ${state.runCoins} coins.`;
        }
        icon.setAttribute('href', '#i-restart');
        action.innerHTML = '<svg class="icon"><use href="#i-restart"></use></svg><span>Play again</span>';
        overlay.classList.add('visible');
        sound(reason === 'collision' ? 'collision' : 'achievement');
        renderChallenge();
    }

    function checkAchievements(run) {
        ACHIEVEMENTS.forEach(achievement => {
            if (data.achievements.includes(achievement.id) || !achievement.test(data, run)) return;
            data.achievements.push(achievement.id);
            data.coins += 15;
            toast(`Achievement unlocked: ${achievement.title} · +15 coins`);
            sound('achievement');
        });
    }

    function pauseGame() {
        if (!state || state.status !== 'playing') return;
        state.status = 'paused';
        $('#pauseButton').innerHTML = '<svg class="icon"><use href="#i-play"></use></svg><span>Resume</span>';
        $('#gameOverlay').classList.add('visible');
        $('#overlayEyebrow').textContent = 'TAKE YOUR TIME';
        $('#overlayTitle').textContent = 'Paused.';
        $('#overlayMessage').textContent = 'Your run is right where you left it.';
        $('#overlayAction').innerHTML = '<svg class="icon"><use href="#i-play"></use></svg><span>Resume game</span>';
        $('#gameOverlay .overlay-icon use').setAttribute('href', '#i-pause');
    }

    function resumeGame() {
        if (!state || state.status !== 'paused') return;
        state.status = 'playing';
        lastFrameTime = 0;
        $('#gameOverlay').classList.remove('visible');
        $('#pauseButton').innerHTML = '<svg class="icon"><use href="#i-pause"></use></svg><span>Pause</span>';
        if (!frameId) frameId = window.requestAnimationFrame(gameFrame);
    }

    function selectMode(mode) {
        if (!MODES[mode]) return;
        if (state?.status === 'playing' || state?.status === 'paused') finishGame('restart');
        state = { mode, status: 'idle' };
        $$('.mode-option').forEach(button => {
            const selected = button.dataset.mode === mode;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        $('#modeLabel').textContent = MODES[mode].label;
        $('#boardEntities').replaceChildren();
        entityElements.clear();
        $('#opponentScoreWrap').hidden = !['ai', 'versus'].includes(mode);
        $('#opponentLabel').textContent = mode === 'ai' ? 'AI SNAKE' : 'PLAYER 2';
        $('#scoreValue').textContent = '000';
        $('#opponentScore').textContent = '000';
        $('#timerLabel').textContent = mode === 'timeattack' ? '01:00' : '00:00';
        $('#board').style.setProperty('--board-size', data.boardSize);
        $('#overlayEyebrow').textContent = 'THE ARCADE IS YOURS';
        $('#overlayTitle').textContent = `${MODES[mode].name}.`;
        $('#overlayMessage').textContent = mode === 'versus'
            ? 'Player 1: arrows · Player 2: W A S D. Last one slithering wins.'
            : mode === 'ai'
                ? 'Race a clever bot to the snacks. Arrow keys or WASD to move.'
                : mode === 'timeattack'
                    ? 'Grab as many snacks as you can before the 60-second timer runs out.'
                    : mode === 'survival'
                        ? 'Dodge the obstacles. More appear as your score grows.'
                        : mode === 'endless'
                            ? 'The edges wrap around. How long can you keep growing?'
                            : 'Pick a direction and avoid the walls. How long can you last?';
        $('#overlayAction').innerHTML = '<svg class="icon"><use href="#i-play"></use></svg><span>Start game</span>';
        $('#gameOverlay').classList.add('visible');
        $('#pauseButton').disabled = true;
        $('#replayButton').disabled = !lastReplay;
    }

    function handleDirectionInput(event) {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const input = KEY_TO_DIRECTION[event.key];
        if (!input || !state) return;
        if ($('.modal[open]')) return;
        if (state.status === 'paused') return;
        event.preventDefault();
        if (state.mode === 'versus' && PLAYER_TWO_KEYS.has(event.key)) {
            setDirection(PLAYER_TWO_DIRECTIONS[event.key.toLowerCase()], 2);
            return;
        }
        setDirection(input[0], 1);
    }

    function changeTrack(index, autoplay = data.musicEnabled) {
        data.musicTrack = (index + TRACKS.length) % TRACKS.length;
        saveData();
        updateTrackUI();
        if (autoplay) startTrackAudio();
    }

    function updateTrackUI() {
        const track = TRACKS[data.musicTrack];
        $('#trackTitle').textContent = track.title;
        $('#trackArtist').textContent = `${track.artist} · ${String(data.musicTrack + 1).padStart(2, '0')} / 05`;
        $('#musicToggle').setAttribute('aria-label', data.musicEnabled ? 'Pause music' : 'Play music');
        $('#musicToggle').title = data.musicEnabled ? 'Pause music' : 'Play music';
        $('#musicToggle').innerHTML = `<svg class="icon"><use href="#i-${data.musicEnabled ? 'pause' : 'play'}"></use></svg>`;
        updateMuteMusicButton();
        $('#equalizer').classList.toggle('playing', data.musicEnabled);
        $$('.playlist-track').forEach((button, trackIndex) => {
            button.classList.toggle('active', trackIndex === data.musicTrack);
            const use = button.querySelector('use');
            if (use) use.setAttribute('href', `#i-${trackIndex === data.musicTrack && data.musicEnabled ? 'pause' : 'play'}`);
        });
    }

    function updateMuteMusicButton() {
        const button = $('#muteMusicButton');
        const label = data.musicVolume > 0 ? 'Mute music' : 'Unmute music';
        const icon = `#i-${data.musicVolume > 0 ? 'volume' : 'volume-off'}`;
        if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
        if (button.title !== label) button.title = label;
        const use = $('#muteMusicButton use');
        if (use.getAttribute('href') !== icon) use.setAttribute('href', icon);
    }

    function playMusic() {
        data.musicEnabled = true;
        saveData();
        updateTrackUI();
        startTrackAudio();
    }

    function startTrackAudio() {
        const track = TRACKS[data.musicTrack];
        const nextAudio = new Audio(track.file);
        nextAudio.loop = true;
        nextAudio.preload = 'none';
        nextAudio.volume = 0;
        const previousAudio = currentAudio;
        currentAudio = nextAudio;
        nextAudio.play().then(() => {
            const startedAt = performance.now();
            const fadeDuration = 650;
            const target = data.musicVolume / 100;
            const fade = now => {
                const progress = Math.min(1, (now - startedAt) / fadeDuration);
                nextAudio.volume = target * progress;
                if (previousAudio) previousAudio.volume = target * (1 - progress);
                if (progress < 1 && data.musicEnabled) requestAnimationFrame(fade);
                else if (previousAudio) {
                    previousAudio.pause();
                    previousAudio.currentTime = 0;
                }
            };
            requestAnimationFrame(fade);
        }).catch(error => {
            if (currentAudio === nextAudio) {
                data.musicEnabled = false;
                updateTrackUI();
            }
            console.error('Could not play the selected local soundtrack.', error);
            toast('Could not play this track. Try again after checking your browser audio settings.', 'error');
        });
    }

    function pauseMusic() {
        data.musicEnabled = false;
        saveData();
        updateTrackUI();
        if (currentAudio) {
            const fadingAudio = currentAudio;
            const startVolume = fadingAudio.volume;
            const startedAt = performance.now();
            const fade = now => {
                const progress = Math.min(1, (now - startedAt) / 400);
                fadingAudio.volume = startVolume * (1 - progress);
                if (progress < 1) requestAnimationFrame(fade);
                else fadingAudio.pause();
            };
            requestAnimationFrame(fade);
        }
    }

    function openPlaylist() {
        const list = $('#playlistList');
        list.replaceChildren();
        TRACKS.forEach((track, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'playlist-track';
            button.dataset.track = String(index);
            button.innerHTML = `<span class="playlist-track-number">${String(index + 1).padStart(2, '0')}</span><span><strong></strong><small>Original arcade soundtrack</small></span><svg class="icon"><use href="#i-play"></use></svg>`;
            button.querySelector('strong').textContent = track.title;
            list.append(button);
        });
        updateTrackUI();
        $('#playlistModal').showModal();
    }

    function showDialog(dialog) {
        if (!dialog.open) dialog.showModal();
    }

    function bindEvents() {
        $('#overlayAction').addEventListener('click', () => {
            if (state?.status === 'paused') resumeGame();
            else startGame();
        });
        $('#pauseButton').addEventListener('click', () => {
            if (state?.status === 'paused') resumeGame();
            else pauseGame();
        });
        $('#restartButton').addEventListener('click', () => startGame());
        $('#replayButton').addEventListener('click', () => startGame(true));
        $$('.mode-option').forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));
        window.addEventListener('keydown', event => {
            if ($('.modal[open]')) return;
            if (movementKeys.has(event.key)) handleDirectionInput(event);
            else if (event.key === 'Escape' && state?.status === 'playing') pauseGame();
            else if (event.code === 'Space' && !['INPUT', 'BUTTON', 'SELECT'].includes(document.activeElement.tagName)) {
                event.preventDefault();
                if (state?.status === 'playing') pauseGame();
                else if (state?.status === 'paused') resumeGame();
            }
        });
        $$('[data-direction]').forEach(button => {
            button.addEventListener('pointerdown', event => {
                event.preventDefault();
                setDirection(button.dataset.direction);
            });
        });
        $('#board').addEventListener('pointerdown', event => {
            if (event.target.closest('button')) return;
            $('#board').focus({ preventScroll: true });
        }, { passive: true });
        $('#settingsTrigger').addEventListener('click', () => showDialog($('#settingsModal')));
        $('#customizeButton').addEventListener('click', () => showDialog($('#settingsModal')));
        $('#profileTrigger').addEventListener('click', () => showDialog($('#profileModal')));
        $('#achievementsTrigger').addEventListener('click', () => showDialog($('#achievementsModal')));
        $('#closeAchievements').addEventListener('click', () => $('#achievementsModal').close());
        $('#playlistButton').addEventListener('click', openPlaylist);
        $('#closePlaylist').addEventListener('click', () => $('#playlistModal').close());
        $('#playlistList').addEventListener('click', event => {
            const button = event.target.closest('button[data-track]');
            if (!button) return;
            data.musicEnabled = true;
            changeTrack(Number(button.dataset.track), true);
        });
        $('#profileForm').addEventListener('submit', event => {
            event.preventDefault();
            const name = $('#nameInput').value.trim();
            if (!name) {
                $('#nameInput').setCustomValidity('Please enter a player name.');
                $('#nameInput').reportValidity();
                return;
            }
            $('#nameInput').setCustomValidity('');
            data.profileName = name.slice(0, 18);
            saveData();
            updateProfile();
            $('#profileModal').close();
            toast('Player profile saved.');
        });
        $('#themeSelect').addEventListener('change', event => updatePreference('theme', event.target.value));
        $('#boardSizeSelect').addEventListener('change', event => updatePreference('boardSize', Number(event.target.value)));
        $('#speedSelect').addEventListener('input', event => {
            data.speed = Number(event.target.value);
            $('#speedValue').textContent = String(data.speed);
        });
        $('#speedSelect').addEventListener('change', saveData);
        $('#controlSelect').addEventListener('change', event => updatePreference('controls', event.target.value));
        $('#animationSelect').addEventListener('change', event => updatePreference('animation', event.target.value));
        $('#qualitySelect').addEventListener('change', event => updatePreference('quality', event.target.value));
        $('#mapSelect').addEventListener('change', event => updatePreference('map', event.target.value));
        $$('.skin-swatch').forEach(button => button.addEventListener('click', () => updatePreference('skin', button.dataset.skin)));
        [$('#musicVolume'), $('#musicVolumeSetting')].forEach(input => input.addEventListener('input', event => {
            data.musicVolume = Number(event.target.value);
            if (data.musicVolume > 0) {
                lastMusicVolume = data.musicVolume;
                data.restoreMusicVolume = lastMusicVolume;
            }
            $('#musicVolume').value = event.target.value;
            $('#musicVolumeSetting').value = event.target.value;
            if (currentAudio) currentAudio.volume = data.musicVolume / 100;
            updateMuteMusicButton();
        }));
        [$('#musicVolume'), $('#musicVolumeSetting')].forEach(input => input.addEventListener('change', saveData));
        $('#sfxVolume').addEventListener('input', event => {
            data.sfxVolume = Number(event.target.value);
        });
        $('#sfxVolume').addEventListener('change', saveData);
        $('#musicToggle').addEventListener('click', () => {
            if (data.musicEnabled) pauseMusic();
            else playMusic();
        });
        $('#muteMusicButton').addEventListener('click', () => {
            data.musicVolume = data.musicVolume > 0 ? 0 : lastMusicVolume;
            if (data.musicVolume > 0) {
                lastMusicVolume = data.musicVolume;
                data.restoreMusicVolume = lastMusicVolume;
            }
            $('#musicVolume').value = String(data.musicVolume);
            $('#musicVolumeSetting').value = String(data.musicVolume);
            if (currentAudio) currentAudio.volume = data.musicVolume / 100;
            saveData();
            updateTrackUI();
        });
        $('#nextTrack').addEventListener('click', () => changeTrack(data.musicTrack + 1, data.musicEnabled));
        $('#previousTrack').addEventListener('click', () => changeTrack(data.musicTrack - 1, data.musicEnabled));
        $('#fullscreenButton').addEventListener('click', async () => {
            try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await $('.game-card').requestFullscreen();
            } catch (error) {
                console.error('Could not change fullscreen mode.', error);
                toast('Fullscreen is not available in this browser.', 'error');
            }
        });
        $('#resetDataButton').addEventListener('click', () => showDialog($('#resetModal')));
        $('#cancelReset').addEventListener('click', () => $('#resetModal').close());
        $('#confirmReset').addEventListener('click', resetData);
        document.addEventListener('click', event => {
            if (event.target.closest('button')) sound('click');
        });
    }

    function updatePreference(key, value) {
        data[key] = value;
        updateSettingsUI();
        saveData();
        if (key === 'map') toast(`${value[0].toUpperCase()}${value.slice(1)} environment selected.`);
        if (key === 'skin') toast('Snake color updated.');
    }

    function resetData() {
        data = freshData();
        lastMusicVolume = data.restoreMusicVolume;
        lastReplay = null;
        if (currentAudio) {
            currentAudio.pause();
            currentAudio = null;
        }
        data.musicEnabled = false;
        saveData();
        state = { mode: 'classic', status: 'idle' };
        selectMode('classic');
        updateProfile();
        updateSettingsUI();
        updateTrackUI();
        $('#replayButton').disabled = true;
        $('#resetModal').close();
        $('#settingsModal').close();
        toast('Your arcade has been reset.');
    }

    function renderPlaylist() {
        updateTrackUI();
    }

    function initialize() {
        state = { mode: 'classic', status: 'idle' };
        data.musicEnabled = false;
        updateSettingsUI();
        updateProfile();
        renderPlaylist();
        $('#board').style.setProperty('--board-size', data.boardSize);
        $('#challengeDate').textContent = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date());
        $('#gameOverlay').classList.add('visible');
        $('#replayButton').disabled = !lastReplay;
        bindEvents();
        if ('serviceWorker' in navigator && location.protocol !== 'file:') {
            navigator.serviceWorker.register('./sw.js').catch(error => {
                console.error('Could not register the offline app shell.', error);
            });
        }
    }

    initialize();
})();
