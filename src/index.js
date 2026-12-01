const readline = require("node:readline/promises");

const personagens = [
    { NOME: "Mario", VELOCIDADE: 4, MANOBRABILIDADE: 3, PODER: 3 },
    { NOME: "Peach", VELOCIDADE: 3, MANOBRABILIDADE: 4, PODER: 2 },
    { NOME: "Yoshi", VELOCIDADE: 2, MANOBRABILIDADE: 4, PODER: 3 },
    { NOME: "Bowser", VELOCIDADE: 5, MANOBRABILIDADE: 2, PODER: 5 },
    { NOME: "Luigi", VELOCIDADE: 3, MANOBRABILIDADE: 4, PODER: 4 },
    { NOME: "Donkey Kong", VELOCIDADE: 2, MANOBRABILIDADE: 2, PODER: 5 },
];

const RODADAS = 5;

const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
terminal.on("SIGINT", () => {
    console.log("\nCorrida interrompida.");
    process.exit(0);
});

async function rollDice(characterName) {
    await terminal.question(`\n👉 Aperte ENTER para rolar o dado de ${characterName}...`);
    return Math.floor(Math.random() * 6) + 1;
}

async function getRandomBlock() {
    const random = Math.random();
    if (random < 0.33) return "RETA";
    if (random < 0.66) return "CURVA";
    return "CONFRONTO";
}

async function getRandomWeapon() {
    return Math.random() < 0.5
        ? { NOME: "CASCO", ARTIGO: "um", DANO: 1, EMOJI: "🐢" }
        : { NOME: "BOMBA", ARTIGO: "uma", DANO: 2, EMOJI: "💣" };
}

async function escolherPersonagem() {
    console.log("Escolha seu personagem:\n");
    personagens.forEach((p, i) => {
        console.log(
            `${i + 1}. ${p.NOME} (Velocidade ${p.VELOCIDADE}, Manobrabilidade ${p.MANOBRABILIDADE}, Poder ${p.PODER})`
        );
    });

    while (true) {
        const resposta = await terminal.question("\n👉 Digite o número e aperte ENTER: ");
        const escolhido = personagens[Number(resposta) - 1];
        if (escolhido) return escolhido;
        console.log(`Opção inválida. Escolha um número de 1 a ${personagens.length}.`);
    }
}

function sortearAdversario(jogador) {
    const adversarios = personagens.filter((p) => p !== jogador);
    return adversarios[Math.floor(Math.random() * adversarios.length)];
}

async function logRollResult(characterName, block, diceResult, attribute) {
    console.log(
        `${characterName} 🎲 rolou um dado de ${block}: ${diceResult} + ${attribute} = ${diceResult + attribute}`
    );
}

async function playRaceEngine(character1, character2) {
    for (let round = 1; round <= RODADAS; round++) {
        console.log(`🏁 Rodada ${round}`);

        const block = await getRandomBlock();
        console.log(`Bloco: ${block}`);

        const attributeName = { RETA: "velocidade", CURVA: "manobrabilidade", CONFRONTO: "poder" }[block];
        const attributeKey = attributeName.toUpperCase();

        let arma;
        if (block === "CONFRONTO") {
            arma = await getRandomWeapon();
            console.log(`Arma sorteada: ${arma.NOME} ${arma.EMOJI} (tira ${arma.DANO} ponto(s))`);
            console.log(`${character1.NOME} confrontou com ${character2.NOME}! 🥊`);
        }

        const diceResult1 = await rollDice(character1.NOME);
        await logRollResult(character1.NOME, attributeName, diceResult1, character1[attributeKey]);

        const diceResult2 = await rollDice(character2.NOME);
        await logRollResult(character2.NOME, attributeName, diceResult2, character2[attributeKey]);

        const total1 = diceResult1 + character1[attributeKey];
        const total2 = diceResult2 + character2[attributeKey];
        console.log();

        if (block === "CONFRONTO") {
            const power1 = total1;
            const power2 = total2;

            if (power1 === power2) {
                console.log("Confronto empatado! Nenhum ponto foi perdido");
            } else {
                const [vencedor, perdedor] = power1 > power2 ? [character1, character2] : [character2, character1];
                console.log(`${vencedor.NOME} venceu o confronto e lançou ${arma.ARTIGO} ${arma.NOME}! ${arma.EMOJI}`);
                const perdido = Math.min(arma.DANO, perdedor.PONTOS);
                perdedor.PONTOS -= perdido;
                console.log(
                    perdido > 0
                        ? `${perdedor.NOME} perdeu ${perdido} ponto(s)`
                        : `${perdedor.NOME} não tinha pontos para perder`
                );

                if (Math.random() < 0.5) {
                    vencedor.PONTOS++;
                    console.log(`${vencedor.NOME} ganhou um TURBO e marcou +1 ponto! 🚀`);
                }
            }
        } else if (total1 > total2) {
            console.log(`${character1.NOME} marcou um ponto!`);
            character1.PONTOS++;
        } else if (total2 > total1) {
            console.log(`${character2.NOME} marcou um ponto!`);
            character2.PONTOS++;
        } else {
            console.log("Empate na rodada! Ninguém pontuou");
        }

        console.log("\n-----------------------------\n");
    }
}

async function declareWinner(character1, character2) {
    console.log("Resultado final:");
    console.log(`${character1.NOME}: ${character1.PONTOS} ponto(s)`);
    console.log(`${character2.NOME}: ${character2.PONTOS} ponto(s)`);

    if (character1.PONTOS > character2.PONTOS) {
        console.log(`\n${character1.NOME} venceu a corrida! Parabéns! 🏆`);
    } else if (character2.PONTOS > character1.PONTOS) {
        console.log(`\n${character2.NOME} venceu a corrida! Parabéns! 🏆`);
    } else {
        console.log("\nA corrida terminou em empate! 🤝");
    }
}

(async function main() {
    const escolhido = await escolherPersonagem();
    const player1 = { ...escolhido, PONTOS: 0 };
    const player2 = { ...sortearAdversario(escolhido), PONTOS: 0 };

    console.log(`
🏁🚨 Corrida entre ${player1.NOME} e ${player2.NOME} começando...\n`);

    await playRaceEngine(player1, player2);
    await declareWinner(player1, player2);
    terminal.close();
})();
