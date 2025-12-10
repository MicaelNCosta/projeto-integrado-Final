import {
    Player
} from './player.js';
import {
    InputHandler
} from './input.js';
import {
    Background
} from './background.js';
import {
    FlyingEnemy,
    ClimbingEnemy,
    GroundEnemy,
    DashingEnemy
} from './enemies.js';
import {
    UI
} from './UI.js';


window.addEventListener('load', () => {
    const canvas = document.getElementById('canvas1');
    const ctx = canvas.getContext('2d');
    canvas.width = 900;
    canvas.height = 500;

    class Game {
        constructor(width, height) {
            this.width = width;
            this.height = height;
            this.groundMargin = 80;
            this.speed = 0;
            this.maxSpeed = 4;

            // começa na tela de MENU
            this.inMenu = true;

            this.enemyBurst = 1; // quantos inimigos cria por vez

            // SKINS DO PLAYER
            this.skins = ['Padrão', 'Azul', 'Vermelho'];
            this.skinIndex = 0;
            this.skin = this.skins[this.skinIndex];


            // dificuldade padrão
            this.difficulty = 'Normal';
            this.enemyTypes = ['ground', 'flying', 'climbing'];  // vai ser ajustado em setDifficulty
            this.setDifficulty(this.difficulty);


            this.background = new Background(this);
            this.player = new Player(this);
            this.input = new InputHandler(this);
            this.UI = new UI(this);

            this.enemies = [];
            this.particles = [];
            this.collisions = [];

            this.enemyTimer = 0;
            this.enemyInterval = 1000;

            this.maxParticles = 200;
            this.debug = false;
            this.score = 0;
            this.fontColor = 'black';
            this.time = 0;
            this.winningScore = 25;
            //this.maxTime = 30000; // 30s
            this.gameOver = false;
            
            // vidas
            this.maxLives = 6;   // valor padrão (ajustado pela dificuldade)
            this.lives = this.maxLives;


            // HALL DA FAMA, limita para 3 condicoes melhores
            this.maxEntries = 3;           // máximo de registros no ranking
            this.maxNameLength = 12;       // máximo de caracteres no nome
            this.highScores = this.loadHighScores(); // carrega do localStorage
            this.highScoreRegistered = false;        // se já processou o ranking neste game over
            this.awaitingName = false;     // se está esperando o jogador digitar o nome
            this.currentName = '';         // nome sendo digitado


            // estado inicial do player
            this.player.currentState = this.player.states[0];
            this.player.currentState.enter();

            // áudio
            this.audio = {
                boom: document.getElementById('boom_sfx'),
                started: false,
                start() {
                    if (this.started || !this.boom) return;
                    this.started = true;
                    this.boom.play().then(() => {
                        this.boom.pause();
                        this.boom.currentTime = 0;
                    }).catch(() => {});
                },
                playBoom() {
                    if (!this.boom) return;
                    const sfx = this.boom.cloneNode();
                    sfx.volume = 0.9;
                    sfx.play().catch(() => {});
                }
            };
        }

        setSkinByIndex(index) {
        if (index < 0 || index >= this.skins.length) return;
            this.skinIndex = index;
            this.skin = this.skins[index];
        }


        setDifficulty(level) {
            this.difficulty = level;

            switch (level) {
                case 'Fácil':
                    this.maxSpeed = 3;
                    this.enemyBurst = 1;
                    this.enemyInterval = 1400; // inimigos aparecem com menos frequência
                    this.enemyTypes = ['ground', 'flying', 'climbing', 'dashing'];
                    this.maxLives = 6;   // até 6 vidas
                break;

                case 'Difícil':
                    this.maxSpeed = 7;
                    this.enemyInterval = 300;  // mais inimigos
                    this.enemyBurst = 3;
                    this.enemyTypes = ['ground', 'flying', 'climbing', 'dashing'];
                    this.maxLives = 3;   // máximo 3 vidas
                break;

                case 'Normal':

                default:
                    this.maxSpeed = 5;
                    this.enemyInterval = 600;
                    this.enemyBurst = 1;
                    this.enemyTypes = ['ground', 'flying', 'climbing','dashing'];
                    this.maxLives = 5;   // 5 vidas
                break;
                }

                // garante que as vidas atuais não passem do máximo
                if (this.lives > this.maxLives) {
                    this.lives = this.maxLives;
                }
        }



        // NOVO: atualiza o ranking de maiores pontuações
        registerHighScore(playerName) {
            this.highScores.push({
                name: playerName || "SemNome",
                score: this.score
            });

            // Ordena do maior para o menor
            this.highScores.sort((a, b) => b.score - a.score);

            // Mantém só os 3
            this.highScores = this.highScores.slice(0, 3);
        }

        // Carrega ranking do localStorage
        loadHighScores() {
            try {
                const data = localStorage.getItem('runnerHighScores');
                if (data) {
                    const parsed = JSON.parse(data);
                    if (Array.isArray(parsed)) {
                        return parsed
                            .filter(e => e && typeof e.name === 'string' && typeof e.score === 'number');
                    }
                }
            } catch (e) {
                console.warn('Erro ao carregar highScores:', e);
            }
            return [];
        }

        // Salva ranking no localStorage
        saveHighScores() {
            try {
                localStorage.setItem('runnerHighScores', JSON.stringify(this.highScores));
            } catch (e) {
                console.warn('Erro ao salvar highScores:', e);
            }
        }

        // Verifica se a pontuação atual entra no ranking
        qualifiesForHighScore() {
            if (this.highScores.length < this.maxEntries) return true;
            const lowest = this.highScores[this.highScores.length - 1];
            return this.score > lowest.score;
        }

        // Toca som de recorde
        playRecordSound() {
            const recordAudio = document.getElementById('record_sfx') || document.getElementById('boom_sfx');
            if (recordAudio) {
                try {
                    recordAudio.currentTime = 0;
                    recordAudio.play();
                } catch (e) {
                    // ignora erro de autoplay
                }
            }
        }

        // Finaliza a digitação do nome e registra no ranking
        finishNameEntry() {
            let name = (this.currentName || '').trim();
            if (!name) name = 'SemNome';
            name = name.substring(0, this.maxNameLength);

            // Verifica se já existe alguém com esse nome
            const existing = this.highScores.find(
                entry => entry.name.toLowerCase() === name.toLowerCase()
            );

            if (existing) {
                // Se já existe, só atualiza se o novo score for maior
                if (this.score > existing.score) {
                    existing.score = this.score;
                }
            } else {
                this.highScores.push({ name, score: this.score });
            }

            // Ordena e limita
            this.highScores.sort((a, b) => b.score - a.score);
            this.highScores = this.highScores.slice(0, this.maxEntries);

            this.saveHighScores();
            this.playRecordSound();

            this.highScoreRegistered = true;
            this.awaitingName = false;
            this.currentName = '';
        }


        // NOVO: reinicia o jogo sem recarregar a página
        reset() {
            // zera variáveis principais
            this.score = 0;
            this.time = 0;
            this.lives = this.maxLives;
            this.gameOver = false;

            // se você estiver usando esse controle pro ranking:
            this.highScoreRegistered = false;
            this.awaitingName = false;
            this.currentName = '';

            // limpa inimigos, partículas e colisões
            this.enemies = [];
            this.particles = [];
            this.collisions = [];
            this.enemyTimer = 0;

            // recria fundo e player (seguro, não adiciona eventos)
            this.background = new Background(this);
            this.player = new Player(this);

            // estado inicial do player
            this.player.currentState = this.player.states[0];
            this.player.currentState.enter();

        }


        update(deltaTime) {
            this.time += deltaTime;

            // Se está no menu: não conta tempo, não spawn inimigos
            if (this.inMenu) {
                this.background.update();
                this.player.update([], deltaTime);
                return;
            }

            // Só conta tempo durante o jogo
            this.time += deltaTime;

            this.background.update();
            this.player.update(this.input.keys, deltaTime);

            if (this.enemyTimer > this.enemyInterval) {
                const burst = this.enemyBurst || 1;
                for (let i = 0; i < burst; i++) {
                    this.addEnemy();
                }
                this.enemyTimer = 0;
            } else {
                this.enemyTimer += deltaTime;
            }


            this.enemies.forEach(e => e.update(deltaTime));
            this.particles.forEach(p => p.update(deltaTime));
            this.collisions.forEach(c => c.update(deltaTime));

            if (this.particles.length > this.maxParticles) {
                this.particles.length = this.maxParticles;
            }

            this.enemies = this.enemies.filter(e => !e.markedForDeletion);
            this.particles = this.particles.filter(p => !p.markedForDeletion);
            this.collisions = this.collisions.filter(c => !c.markedForDeletion);

        
        // Se o jogo acabou e ainda não processamos o ranking,
        // verificamos se essa pontuação entra no Hall da Fama
        if (this.gameOver && !this.highScoreRegistered && !this.awaitingName) {
            if (this.qualifiesForHighScore()) {
                this.awaitingName = true;
                this.currentName = '';
            } else {
                // Não entrou no ranking, mas já marcamos como processado
                this.highScoreRegistered = true;
            }
        }


        }

        draw(context) {
            this.background.draw(context);
            this.player.draw(context);
            this.enemies.forEach(e => e.draw(context));
            this.particles.forEach(p => p.draw(context));
            this.collisions.forEach(c => c.draw(context));
            this.UI.draw(context);
        }

        addEnemy() {
        
        const types = this.enemyTypes || ['ground', 'flying', 'climbing'];
        const type = types[Math.floor(Math.random() * types.length)];

        switch (type) {
            case 'ground':
                this.enemies.push(new GroundEnemy(this));
                break;
            case 'flying':
                this.enemies.push(new FlyingEnemy(this));
                break;
            case 'climbing':
                this.enemies.push(new ClimbingEnemy(this));
                break;
            case 'dashing':
                this.enemies.push(new DashingEnemy(this));
                break;
        }
}

    }

    
    const game = new Game(canvas.width, canvas.height);
        let lastTime = 0;

    function animate(timeStamp) {
        const deltaTime = timeStamp - lastTime;
        lastTime = timeStamp;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Se o jogo acabou, não atualiza mais a lógica, só desenha
        if (!game.gameOver) {
            game.update(deltaTime);
        }
        // mesmo com gameOver, continuamos desenhando (UI, texto piscando, etc.)
        game.draw(ctx);

        // Mantém o loop SEMPRE rodando, pra animação do texto funcionar
        requestAnimationFrame(animate);
    }

    // inicia o loop UMA ÚNICA VEZ
    requestAnimationFrame(animate);



    /// Entrada de teclado para Hall da Fama + restart
    window.addEventListener('keydown', (e) => {
    // Se estamos digitando o nome pro Hall da Fama, trata apenas isso
    if (game.awaitingName) {
        if (e.key === ' ' || e.key === 'Spacebar' || e.code === 'Space' || e.key === 'Backspace') {
            e.preventDefault();
        }

        if (e.key === 'Backspace') {
            game.currentName = game.currentName.slice(0, -1);
        } else if (e.key === 'Enter') {
            game.finishNameEntry();
        } else if (e.key.length === 1) {
            const ch = e.key;
            const regexNome = /^[a-zA-Z0-9 áéíóúãõâêôçÁÉÍÓÚÃÕÂÊÔÇ]$/;
            if (regexNome.test(ch) && game.currentName.length < game.maxNameLength) {
                game.currentName += ch; // ou ch.toUpperCase() se preferir
            }
        }
        return; // não deixa o resto executar enquanto digita nome
    }

        // 2) Se estamos na TELA DE MENU
    if (game.inMenu) {
        // Dificuldade
        if (e.key === '1') {
            game.setDifficulty('Fácil');
        } else if (e.key === '2') {
            game.setDifficulty('Normal');
        } else if (e.key === '3') {
            game.setDifficulty('Difícil');
        }

        // Skins
        if (e.key === '4') {
            game.setSkinByIndex(0); // Padrão
        } else if (e.key === '5') {
            game.setSkinByIndex(1); // Azul
        } else if (e.key === '6') {
            game.setSkinByIndex(2); // Vermelho
        }

        // Iniciar o jogo
        if (e.code === 'Space' || e.key === 'Enter') {
            game.inMenu = false;
            game.reset(); // zera tempo, score, vidas, inimigos...
        }
        return; // não continua tratando outras coisas no menu
    }

    // 3) Restart com espaço (após game over e sem tela de nome)
    if (e.code === 'Space' && game.gameOver && !game.awaitingName) {
        game.reset();
    }
   
});


});
