export class UI {
    constructor(game) {
        this.game = game;
        this.fontSize = 30;
        this.fontFamily = 'Helvetica';
        this.livesImage = document.getElementById('lives');
    }

    draw(ctx) {
        ctx.save();

        // Sem sombras
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;

        ctx.fillStyle = this.game.fontColor;
        ctx.font = this.fontSize + 'px ' + this.fontFamily;

        // =============================
        //  TELA DE MENU INICIAL
        // =============================
        if (this.game.inMenu) {
            ctx.textAlign = 'center';

            // Título
            ctx.font = this.fontSize * 1.6 + 'px ' + this.fontFamily;
            ctx.fillStyle = this.game.fontColor;
            ctx.fillText('Runner Game', this.game.width * 0.5, this.game.height * 0.28);

            // Subtítulo
            ctx.font = this.fontSize * 0.8 + 'px ' + this.fontFamily;
            ctx.fillText(
                'Selecione a dificuldade e a skin antes de começar',
                this.game.width * 0.5,
                this.game.height * 0.28 + 40
            );

            // Cor da dificuldade
            let diffColor = '#f1c40f';
            if (this.game.difficulty === 'Fácil') diffColor = '#2ecc71';
            if (this.game.difficulty === 'Difícil') diffColor = '#e74c3c';

            // Dificuldade atual
            ctx.font = this.fontSize * 0.7 + 'px ' + this.fontFamily;
            ctx.fillStyle = this.game.fontColor;
            ctx.fillText('Dificuldade atual:', this.game.width * 0.5, this.game.height * 0.44);

            ctx.fillStyle = diffColor;
            ctx.fillText(this.game.difficulty, this.game.width * 0.5, this.game.height * 0.44 + 30);

            // Instruções de dificuldade
            ctx.fillStyle = this.game.fontColor;
            ctx.font = this.fontSize * 0.6 + 'px ' + this.fontFamily;
            ctx.fillText(
                '1: Fácil   |   2: Normal   |   3: Difícil',
                this.game.width * 0.5,
                this.game.height * 0.44 + 60
            );

            // Skin atual
            ctx.font = this.fontSize * 0.7 + 'px ' + this.fontFamily;
            ctx.fillText('Skin atual:', this.game.width * 0.5, this.game.height * 0.58);
            ctx.fillText(this.game.skin, this.game.width * 0.5, this.game.height * 0.58 + 30);

            ctx.font = this.fontSize * 0.6 + 'px ' + this.fontFamily;
            ctx.fillText(
                '4: Padrão   |   5: Azul   |   6: Vermelho',
                this.game.width * 0.5,
                this.game.height * 0.58 + 60
            );

            // Mensagem para iniciar
            const blink = Math.sin(Date.now() * 0.005);
            const alpha = 0.5 + 0.5 * Math.abs(blink);

            ctx.globalAlpha = alpha;
            ctx.font = this.fontSize * 0.7 + 'px ' + this.fontFamily;
            ctx.fillText(
                'Pressione ESPAÇO ou ENTER para começar',
                this.game.width * 0.5,
                this.game.height * 0.8
            );
            ctx.globalAlpha = 1;

            ctx.restore();
            return;
        }

        // =============================
        //   VIDAS — TOPO ESQUERDO
        // =============================
        ctx.textAlign = 'left';
        const lifeX = 20;
        const lifeY = 20;

        for (let i = 0; i < this.game.lives; i++) {
            ctx.drawImage(this.livesImage, lifeX + i * 26, lifeY, 24, 24);
        }

        // =============================
        //   PAINEL — CANTO SUPERIOR DIREITO
        // =============================
        const panelWidth = 240;
        const panelHeight = 150;
        const margin = 20;

        const panelX = this.game.width - panelWidth - margin;
        const panelY = margin; // topo

        // FUNDO DO PAINEL
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        const radius = 14;

        ctx.beginPath();
        ctx.moveTo(panelX + radius, panelY);
        ctx.lineTo(panelX + panelWidth - radius, panelY);
        ctx.quadraticCurveTo(panelX + panelWidth, panelY, panelX + panelWidth, panelY + radius);
        ctx.lineTo(panelX + panelWidth, panelY + panelHeight - radius);
        ctx.quadraticCurveTo(panelX + panelWidth, panelY + panelHeight, panelX + panelWidth - radius, panelY + panelHeight);
        ctx.lineTo(panelX + radius, panelY + panelHeight);
        ctx.quadraticCurveTo(panelX, panelY + panelHeight, panelX, panelY + panelHeight - radius);
        ctx.lineTo(panelX, panelY + radius);
        ctx.quadraticCurveTo(panelX, panelY, panelX + radius, panelY);
        ctx.closePath();
        ctx.fill();

        // BORDA
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // ======================================
        //   CONTEÚDO DO PAINEL
        // ======================================
        ctx.textAlign = 'center';
        const cx = panelX + panelWidth / 2;
        let cy = panelY + 35;

        // Título
        ctx.font = this.fontSize * 0.8 + 'px ' + this.fontFamily;
        ctx.fillStyle = this.game.fontColor;
        ctx.fillText('STATUS', cx, cy);

        cy += 28;

        // Score
        ctx.font = this.fontSize * 0.7 + 'px ' + this.fontFamily;
        ctx.fillText('Score: ' + this.game.score, cx, cy);

        cy += 26;

        // Tempo
        const timeText = (this.game.time * 0.001).toFixed(1) + 's';
        ctx.fillText('Tempo: ' + timeText, cx, cy);

        cy += 26;

        // Nível escolhido
        let difficultyColor = '#f1c40f';
        if (this.game.difficulty === 'Fácil') difficultyColor = '#2ecc71';
        if (this.game.difficulty === 'Difícil') difficultyColor = '#e74c3c';

        ctx.fillStyle = this.game.fontColor;
        ctx.fillText('Nível:', cx, cy);

        cy += 22;

        ctx.fillStyle = difficultyColor;
        ctx.font = this.fontSize * 0.6 + 'px ' + this.fontFamily;
        ctx.fillText(this.game.difficulty, cx, cy);

        // =============================
        //  GAME OVER + HALL DA FAMA
        // =============================
        if (this.game.gameOver) {
            // GAME OVER CENTRAL
            ctx.textAlign = 'center';
            ctx.font = this.fontSize * 2 + 'px ' + this.fontFamily;
            ctx.fillStyle = this.game.fontColor;

            if (this.game.score > this.game.winningScore) {
                ctx.fillText(
                    'Boo-yah!',
                    this.game.width * 0.5,
                    this.game.height * 0.5 - 20
                );
                ctx.font = this.fontSize * 0.7 + 'px ' + this.fontFamily;
                ctx.fillText(
                    'Com medo do que?',
                    this.game.width * 0.5,
                    this.game.height * 0.5 + 20
                );
            } else {
                ctx.fillText(
                    'GAME OVER',
                    this.game.width * 0.5,
                    this.game.height * 0.5 - 20
                );
                ctx.font = this.fontSize * 0.7 + 'px ' + this.fontFamily;
                ctx.fillText(
                    'Melhor sorte na próxima!',
                    this.game.width * 0.5,
                    this.game.height * 0.5 + 20
                );
            }

            // REINICIAR
            const blink2 = Math.sin(Date.now() * 0.005);
            ctx.globalAlpha = 0.5 + 0.5 * Math.abs(blink2);
            ctx.font = this.fontSize * 0.7 + 'px ' + this.fontFamily;
            ctx.fillText(
                'Pressione ESPAÇO para reiniciar',
                this.game.width * 0.5,
                this.game.height * 0.5 + 60
            );
            ctx.globalAlpha = 1;

            // HALL DA FAMA — MEIO ESQUERDA
            ctx.textAlign = 'left';
            ctx.font = this.fontSize * 0.75 + 'px ' + this.fontFamily;
            ctx.fillStyle = this.game.fontColor;

            const hallX = 40;
            let hallY = this.game.height * 0.5 - 60;

            ctx.fillText('Hall da Fama:', hallX, hallY);
            hallY += 30;

            ctx.font = this.fontSize * 0.55 + 'px ' + this.fontFamily;

            if (this.game.highScores && this.game.highScores.length > 0) {
                this.game.highScores.forEach((entry, i) => {
                    ctx.fillText(
                        `${i + 1}º - ${entry.name}: ${entry.score}`,
                        hallX,
                        hallY
                    );
                    hallY += 24;
                });
            } else {
                ctx.fillText('Nenhum recorde ainda.', hallX, hallY);
            }
        }

        // =============================
        //  CAIXA DE NOME (HALL DA FAMA)
        // =============================
        if (this.game.awaitingName) {
            const boxWidth = 450;
            const boxHeight = 180;
            const cx = this.game.width * 0.5;
            const cy = this.game.height * 0.5;

            ctx.save();

            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
            ctx.shadowBlur = 0;
            ctx.shadowColor = 'transparent';

            ctx.textAlign = 'center';

            // fundo semi-transparente
            ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
            ctx.fillRect(
                cx - boxWidth / 2,
                cy - boxHeight / 2,
                boxWidth,
                boxHeight
            );

            // borda
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.strokeRect(
                cx - boxWidth / 2,
                cy - boxHeight / 2,
                boxWidth,
                boxHeight
            );

            // textos
            ctx.fillStyle = 'white';
            ctx.font = this.fontSize * 0.8 + 'px ' + this.fontFamily;
            ctx.fillText('Você entrou no Hall da Fama!', cx, cy - 40);

            ctx.font = this.fontSize * 0.6 + 'px ' + this.fontFamily;
            ctx.fillText('Digite seu nome e aperte ENTER:', cx, cy - 5);

            // nome atual digitado
            ctx.font = this.fontSize * 0.9 + 'px ' + this.fontFamily;
            const shownName = this.game.currentName || '_';
            ctx.fillText(shownName, cx, cy + 35);

            ctx.restore();
        }

        ctx.restore();
    }
}
