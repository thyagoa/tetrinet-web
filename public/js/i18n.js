// ===== I18N ENGINE =====
// Loads locale files from /locales/*.json dynamically.
// Falls back to embedded pt-BR strings when running via file:// (no server).
//
// Auto-discovery: fetches locales/manifest.json to find available languages.
// To add a new language: create public/locales/XX-YY.json and add it to manifest.json.
// No code changes needed.
//
// Usage:
//   await i18n.load()                              // load saved or default language
//   i18n.t('ui.createRoom')                        // get string
//   i18n.t('lobby.playerJoined', { name: 'BOT' }) // with interpolation
//   i18n.applyToDOM()                              // translate [data-i18n] elements
//   i18n.availableLocales()                        // list loaded locale metas

const I18N_STORAGE_KEY = 'bricknet_language';
// Resolvido a partir do próprio i18n.js (js/ → ../locales/), para funcionar
// também em tt/*.html e na rota /b/:token do bombardeiro.
const LOCALES_PATH     = (() => {
  try {
    const src = document.currentScript && document.currentScript.src;
    if (src) return new URL('../locales/', src).href;
  } catch (e) { /* ambiente sem URL — usa o relativo */ }
  return 'locales/';
})();
const DEFAULT_LOCALE   = 'pt-BR';

// Fallback list used when manifest.json cannot be fetched (file:// or offline)
const KNOWN_LOCALES = [
  'pt-BR',
];

// ===== EMBEDDED FALLBACK =====
// pt-BR is embedded here so the game works when opened directly as a file (file://)
// without a local web server. When deployed on Netlify, the JSON files are fetched normally.
const LOCALE_PTBR = {
  "meta": {
    "code":        "pt-BR",
    "name":        "Português (Brasil)",
    "flag":        "🇧🇷",
    "author":      "BrickNet Team",
    "version":     "1.0",
    "gameVersion": "0.17b"
  },

  "ui": {
    "gameName":           "BRICKNET",
    "edition":            "BROWSER EDITION (v0.17b)",
    "yourName":           "SEU NOME",
    "tutorial":           "TUTORIAL",
    "settings":           "CONFIGURAÇÕES",
    "createRoom":         "CRIAR SALA",
    "joinRoom":           "ENTRAR EM SALA",
    "roomCode":           "CÓDIGO DA SALA",
    "enterRoom":          "→ ENTRAR NA SALA",
    "howItWorks":         "COMO FUNCIONA",
    "howItWorksText1":    "Crie uma sala e compartilhe o código de 6 letras com seus amigos. Eles entram digitando o código aqui.",
    "howItWorksText2":    "Você pode adicionar bots no lobby para preencher os slots vazios ou substituir jogadores que caírem.",
    "controls":           "CONTROLES",
    "back":               "← VOLTAR",
    "leave":              "← SAIR",
    "copy":               "⧉ COPIAR",
    "copyLink":           "🔗 LINK",
    "copied":             "✓ Copiado!",
    "codeCopied":         "✓ Código copiado!",
    "linkCopied":         "✓ Link copiado!",
    "serverConnecting":   "CONECTANDO AO SERVIDOR...",
    "serverOnline":       "SERVIDOR ONLINE",
    "serverWaiting":      "AGUARDANDO SERVIDOR...",
    "serverReconnecting": "RECONECTANDO...",
    "tagteamUnlocked":    "► TAG TEAM UNLOCKED!",
    "micTitle":           "Microfone",
    "close":              "FECHAR",
    "share":              "COMPARTILHAR",
    "copyLinkFull":       "COPIAR LINK",
    "defaultName":        "JOGADOR_1"
  },

  "index": {
    "easy":   "FÁCIL",
    "medium": "MÉDIO",
    "hard":   "DIFÍCIL"
  },

  "modes": {
    "ffa": {
      "name": "FREE FOR ALL",
      "desc": "Até 6 jogadores"
    },
    "1v1": {
      "name": "1v1",
      "desc": "Duelo"
    },
    "2v2": {
      "name": "2v2",
      "desc": "2 Times"
    },
    "3v3": {
      "name": "3v3",
      "desc": "2 Times"
    },
    "2v2v2": {
      "name": "2v2v2",
      "desc": "3 Times"
    }
  },

  "teams": {
    "teamA": "TIME A",
    "teamB": "TIME B",
    "teamC": "TIME C"
  },

  "lobby": {
    "title":                   "LOBBY",
    "players":                 "JOGADORES",
    "chooseSlot":              "ESCOLHA SEU LUGAR",
    "slotHint":                "Clique num slot vazio para ocupá-lo. Quem não escolher será alocado automaticamente.",
    "emptySlot":               "Slot vazio",
    "waitingPlayer":           "Aguardando jogador...",
    "you":                     "(você)",
    "host":                    "[HOST]",
    "chat":                    "CHAT DA SALA",
    "chatPlaceholder":         "Digite uma mensagem...",
    "addBot":                  "+ ADICIONAR BOT",
    "botDifficulty":           "Dificuldade:",
    "config":                  "CONFIGURAÇÕES",
    "gameMode":                "MODO DE JOGO",
    "startGame":               "▶ INICIAR PARTIDA",
    "waitingHost":             "Aguardando o host iniciar...",
    "roomCreated":             "Sala criada! Compartilhe o código {code} com seus amigos.",
    "youJoined":               "Sala {code} — bem-vindo, {name}!",
    "playerJoined":            "{name} entrou na sala.",
    "playerLeft":              "{name} saiu da sala.",
    "modeChanged":             "Modo alterado para {mode}. Slots resetados.",
    "botsRemovedOnModeChange": "Bots removidos após troca de modo. Adicione-os novamente se desejar.",
    "roomFull":                "Sala cheia. Não é possível adicionar mais bots.",
    "roomNotFound":            "Sala não encontrada. Voltando...",
    "matchEnded":              "Partida encerrada — {result} — prontos para mais uma?",
    "noGameSlotsForBot":       "Slots de jogo cheios — sem espaço para bot.",
    "spectators":              "ESPECTADORES",
    "youTag":                  "VOCÊ",
    "leaveSlotTip":            "Clique para sair do slot"
  },

  "game": {
    "score":         "SCORE",
    "lines":         "LINHAS",
    "level":         "NÍVEL",
    "next":          "PRÓXIMA",
    "target":        "ALVO",
    "players":       "JOGADORES",
    "targetPrev":    "◀",
    "targetSelf":    "EU",
    "targetNext":    "▶",
    "bombs":         "BOMBAS",
    "glossary":      "GLOSSÁRIO",
    "nextBomb":      "PRÓXIMA BOMBA",
    "noTarget":      "→ sem alvo",
    "onYou":         "→ em você",
    "onTarget":      "→ em {name}",
    "noBombs":       "Nenhuma",
    "gameStarted":   "Partida iniciada!",
    "linesCleared":  "{n} linha(s) eliminada(s)!",
    "bombsCaptured": "+{n} bomba(s) capturada(s)!",
    "youDied":       "VOCÊ MORREU",
    "waitingEnd":    "Aguardando fim da partida...",
    "watch":         "👁 ASSISTIR",
    "leaveMatch":    "✕ SAIR",
    "leaveConfirm":  "Você irá sair da partida.\nNão será possível retornar ao lobby desta sessão.\n\nTem certeza?",
    "watching":      "Você está assistindo a partida.",
    "youEliminated": "Você morreu!",
    "botEliminated": "{name} foi eliminado!",
    "bombDiscarded": "Bomba {name} descartada.",
    "noBombDiscard": "Sem bomba para descartar.",
    "noInventory":   "Sem bombas no inventário!",
    "noTarget2":     "Selecione um alvo!",
    "usedOnSelf":    "Você usou {bomb} em si mesmo!",
    "usedOnTarget":  "Você usou {bomb} em {name}!",
    "receivedBomb":  "{attacker} usou {bomb} em você!",
    "botUsedBomb":   "{name} usou {bomb}!",
    "gameOver":      "FIM DE JOGO",
    "draw":          "EMPATE!",
    "victory":       "🏆 VITÓRIA! 🏆",
    "youWon":        "🏆 VOCÊ VENCEU! 🏆",
    "defeat":        "DERROTA!",
    "playerWins":    "{name} VENCEU!",
    "winner":        "Vencedor: {name}",
    "winners":       "Vencedor(es): {names}",
    "team":          "TIME {n}",
    "teamWins":      "{label} VENCEU!",
    "teamMembers":   "Integrantes: {names}",
    "sbTeam":        "TIME",
    "playAgain":     "▶ JOGAR NOVAMENTE",
    "backLobby":     "⬅ VOLTAR AO LOBBY",
    "mainMenu":      "✕ MENU PRINCIPAL",
    "countdown":     "PARTIDA COMEÇA EM",
    "sfxOn":         "Som ligado (M)",
    "sfxOff":        "Som desligado (M)",
    "sbRank":        "#",
    "sbPlayer":      "JOGADOR",
    "sbScore":       "SCORE",
    "sbLines":       "LINHAS",
    "sbLevel":       "NÍVEL",
    "freeForAll":    "FREE FOR ALL",
    "1v1":           "1 VS 1",
    "2v2":           "2 VS 2",
    "3v3":           "3 VS 3",
    "2v2v2":         "2 VS 2 VS 2"
  },

  "specials": {
    "a": {
      "name": "Add Line",
      "desc": "Adiciona uma linha de lixo ao campo do alvo"
    },
    "c": {
      "name": "Clear Line",
      "desc": "Remove a linha mais baixa do campo do alvo"
    },
    "b": {
      "name": "Clear Specials",
      "desc": "Limpa todas as bombas do campo do alvo"
    },
    "r": {
      "name": "Random Clear",
      "desc": "Remove blocos aleatórios do campo do alvo"
    },
    "o": {
      "name": "Block Bomb",
      "desc": "Explode todos os blocos O e seus vizinhos"
    },
    "q": {
      "name": "Blockquake",
      "desc": "Embaralha todos os blocos do campo do alvo"
    },
    "g": {
      "name": "Gravity",
      "desc": "Aplica gravidade: blocos caem sem buracos"
    },
    "s": {
      "name": "Switch Fields",
      "desc": "Troca seu campo com o campo do alvo"
    },
    "n": {
      "name": "Nuke Field",
      "desc": "Limpa completamente o campo do alvo"
    }
  },

  "controls": {
    "moveLeft":    "Mover Esquerda",
    "moveRight":   "Mover Direita",
    "rotate":      "Rotacionar",
    "softDrop":    "Queda Rápida",
    "hardDrop":    "Drop Instantâneo",
    "targetSelf":  "Alvo: EU",
    "targetPrev":  "Alvo: Anterior",
    "targetNext":  "Alvo: Próximo",
    "useBomb":     "Usar Bomba",
    "discardBomb": "Descartar Bomba"
  },

  "keys": {
    "Space":        "ESPAÇO",
    "ArrowLeft":    "← ESQ",
    "ArrowRight":   "→ DIR",
    "ArrowUp":      "↑ CIMA",
    "ArrowDown":    "↓ BAIXO",
    "ShiftLeft":    "SHIFT ESQ",
    "ShiftRight":   "SHIFT DIR",
    "ControlLeft":  "CTRL ESQ",
    "ControlRight": "CTRL DIR",
    "AltLeft":      "ALT ESQ",
    "AltRight":     "ALT DIR",
    "Enter":        "ENTER",
    "Backspace":    "BACKSPACE",
    "Escape":       "ESC",
    "Tab":          "TAB",
    "numpad":       "NUM {k}"
  },

  "settings": {
    "title":          "CONFIGURAÇÕES",
    "language":       "IDIOMA",
    "languageLabel":  "Idioma do jogo",
    "keybinds":       "CONTROLES",
    "resetBinds":     "↺ RESTAURAR PADRÃO",
    "resetConfirm":   "Restaurar todos os controles para o padrão?",
    "movement":       "MOVIMENTO",
    "targets":        "ALVOS",
    "bombs":          "BOMBAS",
    "pressKey":       "PRESSIONE UMA TECLA...",
    "conflictKey":    "Esta tecla não pode ser usada.",
    "conflictAction": "Conflito! \"{key}\" já está mapeado para \"{action}\".",
    "bombTheme":      "TEMA DE BOMBAS",
    "bombThemeLabel": "Estilo de exibição das bombas",
    "themeLetters":   "ABC LETRAS",
    "themeIcons":     "🎯 ÍCONES"
  },

  "tutorial": {
    "title":         "COMO JOGAR",
    "intro":         "BrickNet é um Tetris multiplayer com bombas especiais. Elimine seus oponentes limpando linhas e usando bombas contra eles!",
    "mechanics":     "MECÂNICAS BÁSICAS",
    "mechanicsText": "Encaixe peças para formar linhas horizontais completas. Cada linha eliminada gera pontos e pode capturar bombas especiais. Quando seu campo encher, você é eliminado.",
    "specials":      "BOMBAS ESPECIAIS",
    "specialsText":  "Ao limpar linhas, você captura bombas do inventário do alvo. Use bombas para atacar oponentes ou se defender. Selecione um alvo com as teclas de alvo antes de usar.",
    "targeting":     "SELEÇÃO DE ALVO",
    "targetingText": "Use as teclas de alvo para selecionar quem receberá sua próxima bomba: Q = você mesmo, W = jogador anterior, E = próximo jogador. Aliados aparecem em verde — evite atacá-los!",
    "modes":         "MODOS DE JOGO",
    "modesText":     "Escolha o modo ao criar a sala. Em modos de equipe, você e seus aliados compartilham a vitória. Bots preenchem slots vazios automaticamente.",
    "controls":      "CONTROLES",
    "controlsText":  "Personalize todas as teclas em Configurações. Os controles abaixo refletem seu mapeamento atual.",
    "back":          "← VOLTAR AO MENU"
  },

  "errors": {
    "enterName":          "Digite seu nome!",
    "codeLength":         "O código deve ter 6 letras.",
    "roomNotFound":       "Sala não encontrada. Verifique o código.",
    "alreadyStarted":     "Esta partida já começou.",
    "roomFull":           "Sala cheia.",
    "roomNotFoundReload": "Sala não encontrada. Recarregue a página.",
    "roomGone":           "Sala não encontrada.",
    "onlyHostBots":       "Apenas o host pode adicionar bots.",
    "roomFullBots":       "Sala cheia. Não é possível adicionar mais bots.",
    "invalidSlot":        "Slot inválido.",
    "linkInvalid":        "Link inválido ou expirado.",
    "linkExpired":        "Link expirado. Peça um novo convite.",
    "moverNotFound":      "Movedor não encontrado."
  },

  "tt": {
    "badge":            "TAG TEAM",
    "classicMode":      "← MODO CLÁSSICO",
    "createRoomTitle":  "CRIAR SALA TAG TEAM",
    "modeFfaDesc":      "Até 6 duplas",
    "mode1v1Desc":      "Duelo de duplas",
    "howItWorks":       "COMO FUNCIONA O TAG TEAM",
    "howItWorksText1":  "Cada slot é controlado por uma dupla: um jogador move as peças e coleta bombas, enquanto o parceiro cuida dos ataques.",
    "howItWorksText2":  "O parceiro pode jogar no celular! Após criar a sala, você receberá um link para convidar seu bombardeiro.",
    "inviteBomber":     "CONVIDAR BOMBARDEIRO",
    "inviteBomberBtn":  "🎯 CONVIDAR BOMBARDEIRO",
    "inviteSubtitle":   "{name}  —  SLOT {n}",
    "scanWithPhone":    "Escaneie com o celular",
    "generatingLink":   "GERANDO LINK...",
    "bomberLinkCopied": "Link do bombardeiro copiado!",
    "shareTitle":       "BrickNet: Tag Team — Bombardeiro",
    "shareText":        "Entre como Bombardeiro nesta partida!",
    "bomberDefault":    "BOMBARDEIRO",
    "bomberPanel":      "🎯 BOMBARDEIRO",
    "waiting":          "AGUARDANDO...",
    "inventory":        "INVENTÁRIO",
    "empty":            "vazio"
  },

  "bomber": {
    "title":             "BOMBARDEIRO",
    "tag":               "🎯 BOMBARDEIRO",
    "chooseName":        "ESCOLHA SEU NOME",
    "enter":             "ENTRAR",
    "waitingConnection": "AGUARDANDO CONEXÃO",
    "room":              "SALA:",
    "slot":              "SLOT:",
    "partner":           "PARCEIRO",
    "points":            "PONTOS: {n}",
    "bombInventory":     "INVENTÁRIO DE BOMBAS",
    "noBombs":           "Sem bombas no inventário",
    "targets":           "ALVOS",
    "noTarget":          "— SEM ALVO —",
    "fire":              "🔥 DISPARAR",
    "connecting":        "CONECTANDO...",
    "waiting":           "AGUARDANDO...",
    "linked":            "● VINCULADO",
    "connectionError":   "ERRO DE CONEXÃO",
    "reconnecting":      "RECONECTANDO...",
    "noServer":          "SEM SERVIDOR",
    "noServerText":      "Este modo requer conexão<br>com o servidor online.",
    "gameEnded":         "JOGO ENCERRADO",
    "gameEndedText":     "Para jogar novamente,<br>peça um novo convite ao Movedor.",
    "closeTab":          "FECHAR ABA",
    "invalidLink":       "LINK INVÁLIDO",
    "invalidLinkText":   "Link inválido.<br>Peça ao seu parceiro<br>um novo link."
  },

  "narrator": {
    "a": {
      "self": [
        "O QUE ELE TÁ FAZENDO?! TÁ SE AFOGANDO NO PRÓPRIO LIXO!",
        "AUTO-SABOTAGEM! ELE ESTÁ CAVANDO A PRÓPRIA COVA!",
        "ERROU O FREIO E CAIU NO PRECIPÍCIO! QUE DESASTRE!",
        "ESTÁ CONSTRUINDO O PRÓPRIO MURO! NÃO VAI PASSAR!",
        "ALGUÉM CHAMA O GUINCHO! ELE SE ENTERROU VIVO!",
        "MAMMA MIA! É UM ATENTADO CONTRA O PRÓPRIO MOTOR!",
        "ELE LIGOU O TURBO... PRA DENTRO DO MURO! QUE LOUCURA!"
      ],
      "ally": [
        "FOGO AMIGO! TÁ JOGANDO CONTRA O TIME, RECRUTA?!",
        "TRAIÇÃO NO TABULEIRO! ELE ACABOU COM O PARCEIRO!",
        "QUE FACADA NAS COSTAS! O ALIADO TÁ MORRENDO!",
        "SABOTAGEM INTERNA! ELE DESTRUIU O PRÓPRIO TIME!",
        "ISSO NÃO FOI AJUDA, FOI UMA EMBOSCADA!",
        "O PARCEIRO NÃO MERECIA ESSE PESO! QUE VERGONHA!",
        "TRAÍRA! O ALIADO VAI PRECISAR DE TERAPIA DEPOIS DESSA!"
      ],
      "enemy": [
        "MANDOU PRO ESPAÇO! SOBE MAIS UMA PRO ADVERSÁRIO!",
        "LIXO NELES! SEM MISERICÓRDIA!",
        "UMA LEMBRANCINHA DO INFERNO PRO ADVERSÁRIO!",
        "JOGOU O RIVAL PRA FORA DA PISTA! QUE JOGADA!",
        "MANDOU UM BLOCO DE CONCRETO NO PEITO DELE!",
        "PRESSÃO TOTAL! O INIMIGO TÁ FICANDO SEM AR!",
        "ENTUPIOOOU O CANO DO ADVERSÁRIO! É BRUTAL!"
      ]
    },
    "c": {
      "self": [
        "RESPIRANDO ALIVIADO! ELE SAIU DA LAMA!",
        "LIMPANDO A PISTA! TUDO SOB CONTROLE POR AQUI!",
        "O MOTOR VOLTOU A RONCAR! LIMPEZA TOTAL!",
        "SAIU DO SUFOCO! O CAMINHO ESTÁ LIVRE!",
        "PISOU NO ACELERADOR E DEIXOU O LIXO PRA TRÁS!",
        "RECUPERAÇÃO ÉPICA! ELE NÃO SE ENTREGA!",
        "ALIVIOU O PESO! AGORA ELE VAI VOAR!"
      ],
      "ally": [
        "SALVOU A PELE DO AMIGO! QUE PARCERIA MONSTRO!",
        "ASSISTÊNCIA DE MESTRE! O TIME ESTÁ ENTROSADO!",
        "DEU UM EMPURRÃOZINHO PRO PARCEIRO! ISSO É TIME!",
        "RECARREGOU AS ENERGIAS DO ALIADO! TRABALHO DE EQUIPE!",
        "VARREU A SUJEIRA DO AMIGO! É O ANJO DA GUARDA!",
        "TIROU O ALIADO DA UTI! QUE RESGATE DE CINEMA!",
        "ESSE É O WINGMAN QUE TODO MUNDO QUERIA!"
      ],
      "enemy": [
        "PAPAI NOEL CHEGOU CEDO?! AJUDOU O INIMIGO!",
        "QUE GENTILEZA É ESSA?! VOCÊ TÁ DANDO VITÓRIA PRA ELES!",
        "CONSERTOU O CARRO DO ADVERSÁRIO! ESTÁ QUERENDO PERDER?!",
        "JOGADA DE AMADOR! O INIMIGO ESTÁ AGRADECENDO!",
        "VOCÊ TÁ NO TIME DELES AGORA?! QUE CARIDADE É ESSA?!",
        "DEU UM KIT DE REPARO PRO RIVAL! INACREDITÁVEL!",
        "LIMPANDO O CAMPO DELE? VOLTA PRO CURSINHO!"
      ]
    },
    "b": {
      "self": [
        "FICOU SEM MUNIÇÃO! JOGOU OS TRUNFOS NO LIXO!",
        "DESARMOU A PRÓPRIA BOMBA! QUE VACILO HISTÓRICO!",
        "ESTÁ ANDANDO NA RESERVA! PERDEU TUDO!",
        "O QUE ELE FEZ?! JOGOU O ARSENAL PELA JANELA!",
        "ESVAZIOU O PENTE NA HORA ERRADA! QUE VERGONHA!",
        "FICOU DESARMADO! É UM ALVO FÁCIL AGORA!",
        "ZAP! OS ESPECIAIS DELE FORAM PRO VINAGRE!"
      ],
      "ally": [
        "ROUBOU O DOCE DO PARCEIRO! QUE DESASTRE DE TIME!",
        "LIMPOU O ARSENAL DO ALIADO! O QUE VOCÊ TEM NA CABEÇA?!",
        "SABOTOU O PODER DO TIME! O AMIGO TÁ FURIOSO!",
        "DEIXOU O ALIADO NA MÃO! QUE FALTA DE VISÃO!",
        "DESTRUIU O TRUNFO DO PARCEIRO! ISSO VAI DAR BRIGA!",
        "TIROU A MUNIÇÃO DO AMIGO! JOGADA DE ESPURRO!",
        "ASSIM NÃO TEM TIME QUE GANHE! DESARMOU O ALIADO!"
      ],
      "enemy": [
        "DESARMADO E PERIGOSO! TIROU O TRUNFO DA MÃO DELE!",
        "SEM ESPECIAIS PRA VOCÊ! JOGADA DE GÊNIO!",
        "CONFISCOU AS ARMAS! O ADVERSÁRIO TÁ INDEFESO!",
        "ESTRANTOU O PLANO DELE! FICOU SEM NADA!",
        "ROUBOU O BRINQUEDO DO RIVAL! QUE MALDADE!",
        "DEIXOU O INIMIGO CHUPANDO DEDO! SEM PODERZINHO!",
        "LIMPEZA DE INVENTÁRIO! O ADVERSÁRIO TÁ NO ZERO!"
      ]
    },
    "r": {
      "self": [
        "REFORMULOU O CAMPO... PRA PIOR! QUE ZONA!",
        "VIROU UM QUEIJO SUÍÇO! ESTÁ TUDO BURACO!",
        "TENTOU SE ARRUMAR E FICOU TODO TORTO! QUE BAGUNÇA!",
        "O TABULEIRO DELE PARECE UM CAMPO MINADO AGORA!",
        "QUE ESTRATÉGIA É ESSA?! ELE SE EXPLODIU POR DENTRO!",
        "BAGUNÇOU O MOTOR! NÃO VAI DURAR MUITO!",
        "ESTÁ TUDO FURADO! PARECE PNEU EM PISTA DE BRITA!"
      ],
      "ally": [
        "BAGUNÇOU O CORETO DO AMIGO! ISSO FOI UM ATENTADO!",
        "QUE AJUDA FOI ESSA?! DESTRUIU O TABULEIRO DO PARCEIRO!",
        "O ALIADO TAVA BEM, AGORA TÁ UMA PENEIRA!",
        "SABOTAGEM ALEATÓRIA! O PARCEIRO VAI INFARTAR!",
        "ISSO NÃO FOI UM ITEM, FOI UM TIRO NO PÉ DO AMIGO!",
        "TRANSFORMOU O CAMPO DO ALIADO NUMA ZONA DE GUERRA!",
        "SOCORRO! ELE TÁ DESTRUINDO O PRÓPRIO TIME!"
      ],
      "enemy": [
        "RASGOU O TABULEIRO DELE! CAOS TOTAL NO ADVERSÁRIO!",
        "ESTILHAÇOS PRA TODO LADO! ELE NÃO SABE O QUE FAZER!",
        "DESMONTOU A ESTRATÉGIA DELE! É PURA CONFUSÃO!",
        "O INIMIGO TÁ TENTANDO SE ACHAR NOS BURACOS! QUE FASE!",
        "UM PRESENTE EXPLOSIVO! O TABULEIRO DELE DESABOU!",
        "MOEU O CAMPO DO ADVERSÁRIO! VIROU SUCATA!",
        "JOGOU UM TORNADO NO RIVAL! TÁ TUDO FORA DO LUGAR!"
      ]
    },
    "o": {
      "self": [
        "EXPLODIU NA PRÓPRIA CARA! KAMIKAZE!",
        "BOOM! O TIRO SAIU PELA CULATRA E DEU RUIM!",
        "ESTÁ BRINCANDO COM FOGO E SE QUEIMOU! QUE BURRICE!",
        "AUTO-DESTRUIÇÃO ATIVADA! ELE SE EXPLODIU!",
        "O MOTOR DETONOU POR DENTRO! QUE FUMAÇA!",
        "FOGO NO PRÓPRIO BURACO! É UM DESASTRE!",
        "BOMBARDEIO INTERNO! ELE TÁ FORA DE CONTROLE!"
      ],
      "ally": [
        "ATAQUE TERRORISTA NO PRÓPRIO TIME! QUE LOUCURA!",
        "DETONOU O PARCEIRO! ISSO VAI DAR UMA BRIGA NO VESTIÁRIO!",
        "EXPLODIU O AMIGO! O TIME TÁ EM RUÍNAS!",
        "JOGOU UMA GRANADA NO COLO DO ALIADO! QUE ABSURDO!",
        "TRAIÇÃO EXPLOSIVA! O PARCEIRO FOI PROS ARES!",
        "SABOTAGEM PESADA! ELE ESTÁ AJUDANDO O INIMIGO!",
        "BOOOOM! O ALIADO TÁ SENTINDO O CALOR!"
      ],
      "enemy": [
        "FOGO NO BURACO! CRATERA ABERTA NO CAMPO DELE!",
        "ALVO ATINGIDO! PULVERIZOU A DEFESA ADVERSÁRIA!",
        "ESTILHAÇOS DE GLÓRIA! O INIMIGO FOI ATINGIDO!",
        "MANDOU ELE PROS ARES! QUE IMPACTO!",
        "UMA BOMBA NO MEIO DO MOTOR! O RIVAL TÁ SENTINDO!",
        "DEMOLIÇÃO CONTROLADA! O ADVERSÁRIO TÁ EM PEDAÇOS!",
        "QUE EXPLOSÃO MONSTRO! O INIMIGO TÁ EM CHOQUE!"
      ]
    },
    "q": {
      "self": [
        "LABIRINTITE TOTAL! ELE TÁ TUDO TORTO!",
        "BALANÇOU O BARCO E CAIU! QUE TRAGÉDIA!",
        "O CHÃO SUMIU! ELE TÁ PERDIDO NO TERREMOTO!",
        "ESTÁ DIRIGINDO EMBRIAGADO?! TUDO TREMENDO!",
        "SACUDIU TANTO QUE O CÉREBRO DESLIGOU!",
        "ESTÁ TUDO FORA DE ALINHAMENTO! QUE DESEQUILÍBRIO!",
        "BATEU NO MURO E FICOU TONTO! QUE FASE!"
      ],
      "ally": [
        "DEIXOU O AMIGO TONTO! TERREMOTO NO PRÓPRIO TIME!",
        "MAREMOTOOO NO PARCEIRO! QUE FALTA DE VISÃO!",
        "SACUDIU A ESTRUTURA DO TIME! O ALIADO VAI CAIR!",
        "ESTÁ QUERENDO DERRUBAR O AMIGO?! QUE VACILO!",
        "TURBULÊNCIA NO ALIADO! O VOO VAI SER ACIDENTADO!",
        "BALANÇOU O TABULEIRO DO PARCEIRO! ISSO É TRAIÇÃO!",
        "TERRA EM TRANSE! O TIME TÁ TODO DESARRUMADO!"
      ],
      "enemy": [
        "TIRA O PÉ DO CHÃO! TÁ TUDO FORA DO LUGAR POR LÁ!",
        "BALANÇOU A ESTRUTURA! NINGUÉM FICA DE PÉ NESSE TREMOR!",
        "MAREMOTOOO NELES! O ADVERSÁRIO TÁ ENJOADO!",
        "TREMOR DE TERRA NO RIVAL! É O FIM DA ESTABILIDADE!",
        "COLOCOU O INIMIGO NUM LIQUIDIFICADOR! QUE LOUCURA!",
        "ABALOU AS ESTRUTURAS DO ADVERSÁRIO! TÁ TUDO TORTO!",
        "NÍVEL 10 NA ESCALA RICHTER! O INIMIGO TÁ NAS CORDAS!"
      ]
    },
    "g": {
      "self": [
        "O PESO DA JUSTIÇA! TUDO ASSENTADO E NO LUGAR!",
        "ORGANIZAÇÃO MÁXIMA! ELE COLOCOU A CASA EM ORDEM!",
        "O CARRO ESTÁ COLADO NO CHÃO! ESTABILIDADE TOTAL!",
        "GRAVIDADE É MINHA AMIGA! TUDO NO SEU DEVIDO LUGAR!",
        "ARRUMOU O MOTOR EM PLENO VOO! QUE HABILIDADE!",
        "TUDO ASSENTADO! AGORA O SHOW VAI CONTINUAR!",
        "FECHOU O PORTA-MALAS! TÁ TUDO COMPACTO E PRONTO!"
      ],
      "ally": [
        "ARRUMOU O CAMPO DO AMIGO! QUE PARCEIRO FIEL!",
        "GRAVIDADE A FAVOR DO TIME! QUE ALÍVIO PRO PARCEIRO!",
        "COLOCOU O ALIADO NO TRILHO! ISSO É SUPORTE!",
        "CONSERTOU O TABULEIRO DO AMIGO! QUE GESTO ÉPICO!",
        "TIME QUE JOGA JUNTO, GANHA JUNTO! TUDO NO CHÃO!",
        "ESTABILIZOU O PARCEIRO! O TIME TÁ MAIS FORTE!",
        "DEU UMA MÃOZINHA NA ARRUMAÇÃO! É O MESTRE DA FAXINA!"
      ],
      "enemy": [
        "CONSERTOU O ADVERSÁRIO?! ASSIM FICA FÁCIL DEMAIS!",
        "DEU UMA MÃOZINHA PRO INIMIGO! TÁ QUERENDO PERDER?!",
        "VOCÊ É MECÂNICO DELES AGORA?! AJUDOU O RIVAL!",
        "ARRUMOU O CAMPO DO CARA! ELE TÁ TE AGRADECENDO!",
        "QUE CARIDADE É ESSA?! O INIMIGO TÁ RINDO DE VOCÊ!",
        "DANDO UMA AULA DE ARRUMAÇÃO PRO ADVERSÁRIO! QUE BURRICE!",
        "CONSERTOU O CARRO DO RIVAL NO MEIO DA PISTA! INACREDITÁVEL!"
      ]
    },
    "switch": {
      "self": [
        "CONFUSÃO NO COCKPIT! ELE TROCOU COM ELE MESMO?!",
        "ERROU O BOTÃO! QUE JOGADA SEM SENTIDO!",
        "GIRANDO EM CÍRCULOS! NÃO MUDOU ABSOLUTAMENTE NADA!",
        "UM CURTO-CIRCUITO NO CÉREBRO! TROCA INVÁLIDA!",
        "ESTÁ TONTINHO?! TROCOU SEIS POR MEIA DÚZIA!",
        "QUE JOGADA FOI ESSA?! FICOU NO MESMO LUGAR!",
        "DESPERDIÇOU O TRUNFO! AUTO-TROCA É PRA AMADORES!"
      ],
      "other": [
        "ROUBOU O CARRO! O JOGO VIROU UM INFERNO!",
        "TROCA DE IDENTIDADE! QUEM É QUEM AGORA?!",
        "LADRÃO QUE ROUBA LADRÃO! QUE CONFUSÃO!",
        "MUDANÇA DE PISTAAA! OS LUGARES FORAM TROCADOS!",
        "O JOGO VIROU DE CABEÇA PRA BAIXO! QUE CAOS!",
        "PEGOU O CAMPO LIMPINHO! QUE GOLPE DE SORTE!",
        "TROCOU DE LUGAR NO PODIUM! TUDO PODE ACONTECER!"
      ]
    },
    "n": {
      "self": [
        "TABULA RASA! NÃO SOBROU PEDRA SOBRE PEDRA!",
        "APAGOU AS LUZES! RECOMEÇO BRUTAL E NECESSÁRIO!",
        "LIMPEZA ATÔMICA! ELE RENASCEU DAS CINZAS!",
        "UMA EXPLOSÃO NUCLEAR DE POSSIBILIDADES!",
        "PULVERIZOU O LIXO! ELE ESTÁ NOVO EM FOLHA!",
        "VARREU A SUJEIRA! O SHOW TEM QUE CONTINUAR!",
        "BOOOOM! REINICIALIZAÇÃO COMPLETA NO COCKPIT!"
      ],
      "ally": [
        "SALVOU O PARCEIRO COM UMA EXPLOSÃO! TUDO LIMPO!",
        "ZEROU O CAMPO DO AMIGO! QUE RESGATE EXPLOSIVO!",
        "UMA BOMBA DE ALÍVIO PRO ALIADO! ELE ESTÁ DE VOLTA!",
        "DESTRUIU O CAOS DO TIME! RECOMEÇO TOTAL!",
        "O ALIADO ESTAVA MORTO, MAS A NUKE SALVOU O DIA!",
        "VARREU O TABULEIRO DO AMIGO! É O FIM DA SUJEIRA!",
        "EXPLOSÃO DE PARCERIA! O ALIADO VOLTOU PRO JOGO!"
      ],
      "enemy": [
        "VOCÊ É O PAPAI NOEL?! LIMPOU O CAMPO DELE!",
        "GENTILEZA ABSURDA! DEU UM TABULEIRO NOVO PRO RIVAL!",
        "ASSIM ELE NÃO PERDE NUNCA! VOCÊ ZEROU O PROBLEMA DELE!",
        "UMA AJUDA EXPLOSIVA PRO INIMIGO! QUE VACILO!",
        "APAGOU O LIXO DO ADVERSÁRIO! VOLTA PRO TUTORIAL!",
        "PRESENTE DE LUXO! O RIVAL TÁ TE MANDANDO UM BEIJO!",
        "DEU UM RESET NA DERROTA DELE! INACREDITÁVEL!"
      ]
    },
    "tetris": [
      "TETRIS MONSTRUOSO! ELE ESMAGOU A CONCORRÊNCIA!",
      "QUATRO LINHAS PRO INFERNO! O IMPACTO FOI BRUTAL!",
      "DEMOLIÇÃO TOTAL! ELE ESTÁ FORA DE CONTROLE!",
      "LOUCURA, LOUCURA! UM TETRIS DE ALTA VOLTAGEM!",
      "EXPLODIU O PLACAR! QUE JOGADA DE MESTRE!",
      "TRITURANDO OS BLOCOS! É O REI DA PISTA!",
      "WIIIIIICKED! UM TETRIS PRA FICAR NA HISTÓRIA!"
    ],
    "linesCleared": [
      "RASPANDO O ASFALTO! MENOS PESO NO MOTOR!",
      "LIMPEZA DE PISTA! ELE ESTÁ NO RITMO!",
      "CORTANDO O LIXO! O CAMINHO ESTÁ ABRINDO!",
      "MAIS ESPAÇO PRA MANOBRAR! ELE AINDA ESTÁ VIVO!",
      "SÓ UMA RASPADA! O SUFOCO DIMINUIU!",
      "REDUZIU A CARGA! O DEDO ESTÁ RÁPIDO!",
      "ABRIU O CAMINHO! CONTINUA ACELERANDO!"
    ],
    "nearDeath": [
      "O MOTOR TÁ FUMANDO! ELE TÁ POR UM FIO!",
      "A PRESSÃO É INSUPORTÁVEL! ELE VAI EXPLODIR!",
      "CADÊ O PALITO?! O JOGADOR ESTÁ EM PÂNICO TOTAL!",
      "RIP IS ABOUT TO BLOW! O TOPO TÁ CHEGANDO!",
      "RESPIRAÇÃO CURTA! ELE TÁ COM A CORDA NO PESCOÇO!",
      "CUIDADO! UM BLOCO ERRADO E O SHOW ACABA!",
      "O RADAR TÁ APITANDO! PERIGO IMINENTE!"
    ],
    "gameOver": [
      "WIPEOUT! ELE FOI ESMAGADO PELO PRÓPRIO JOGO!",
      "FIM DA ESTRADA! O ADVERSÁRIO PASSOU POR CIMA!",
      "JÁ ERA! VIROU PANTUFA NA MÃO DO INIMIGO!",
      "QUE HUMILHAÇÃO! O MOTOR FUNDIU NO FINAL!",
      "EXPLODIU TUDO! FOI PRO VINAGRE SEM DÓ!",
      "NOCAUTE TÉCNICO! VOLTA PROS BOXES, RECRUTA!",
      "O SHOW ACABOU! ELE NÃO DUROU NEM PRO CHEIRO!"
    ],
    "botEliminated": [
      "VIROU SUCATA! O BOT FOI PRO DESMANCHE!",
      "NOCAUTE MECÂNICO! MENOS UM NA PISTA!",
      "PULVERIZADO! O COMPUTADOR FUNDIU O MOTOR!",
      "DESLIGOU OS CIRCUITOS! O BOT FOI PRO VINAGRE!",
      "EXPLODIU EM MIL PEDAÇOS! TCHAU, TCHAU, BOT!",
      "TRITURADO! O JOGADOR É UMA MÁQUINA DE DESTRUIR!",
      "REDUZIDO A PÓ! O BOT NÃO AGUENTOU O TRANCO!"
    ],
    "victory": [
      "A BANDEIRA QUADRICULADA CAIU! O REI DO TABULEIRO!",
      "VITÓRIA BRUTAL! ELE MASSACROU A CONCORRÊNCIA!",
      "O CAMPEÃO CHEGOU! LOUVEM O MESTRE DOS BLOCOS!",
      "INVENCÍVEL! NINGUÉM PODE PARAR ESSE PILOTO!",
      "ESTÁ NO TOPO DO PÓDIO! O SHOW FOI TODO DELE!",
      "DOMÍNIO TOTAL! A VITÓRIA É DOCE E EXPLOSIVA!",
      "LOUD AND PROUD! ELE É O DONO DA PISTA!"
    ],
    "bombCaptured": [
      "MUNIÇÃO NA MÃO! O ARSENAL ESTÁ CHEIO!",
      "PEGOU O TRUNFO! O INFERNO VAI COMEÇAR!",
      "CARREGOU AS ARMAS! ALGUÉM VAI SE DAR MAL!",
      "LOCKED AND LOADED! ELE ESTÁ PRONTO PRO ATAQUE!",
      "TESOURO CAPTURADO! O JOGO FICOU PERIGOSO!",
      "GANHOU O PODER! O ADVERSÁRIO QUE SE CUIDE!",
      "MAIS FOGO NO BURACO! O ARSENAL ESTÁ TURBINADO!"
    ],
    "bombDiscarded": [
      "JOGOU NO LIXO! ELE NÃO PRECISA DISSO!",
      "DESCARTE ESTRATÉGICO! LIMPOU O ESTOQUE!",
      "TCHAU, TRALHA! ELE QUER COISA MELHOR!",
      "MANDOU EMBORA! O INVENTÁRIO ESTÁ LIVRE!",
      "LIXO PRA FORA! NÃO SERVIA PRA NADA!",
      "MANDOU PRO ESPAÇO! ELE ESTÁ FOCADO NO JOGO!",
      "DESCARTE RÁPIDO! SÓ O QUE INTERESSA FICA!",
      "JOGOU O TRUNFO PELA JANELA! QUE DESPERDÍCIO DE PODER!",
      "O ADVERSÁRIO AGRADECE! UMA ARMA A MENOS NA PISTA!",
      "CADÊ A MUNIÇÃO?! ELE JOGOU A CHANCE DE VITÓRIA NO LIXO!",
      "O ARSENAL TÁ VAZIO! ELE ABRIU MÃO DO PRÓPRIO PODER!",
      "VIROU PACIFISTA?! JOGOU A BOMBA FORA E FICOU NA MÃO!",
      "UMA OPORTUNIDADE EXPLOSIVA QUE FOI PRO VINAGRE!",
      "TÁ COM MEDO DE USAR?! JOGOU FORA O QUE PODIA MUDAR O JOGO!"
    ]
  },

  "titles": {
    "home":     "BrickNet",
    "lobby":    "BrickNet — Lobby",
    "game":     "BrickNet — Partida",
    "settings": "BrickNet — Configurações",
    "tutorial": "BrickNet — Tutorial",
    "ttHome":   "BrickNet: Tag Team",
    "ttLobby":  "BrickNet: Tag Team — Lobby",
    "ttGame":   "BrickNet: Tag Team — Partida"
  }
};

// Map of embedded locales — add new ones here when embedding more languages
const EMBEDDED_LOCALES = {
  'pt-BR': LOCALE_PTBR,
};

// ===== ENGINE =====
class I18nEngine {
  constructor() {
    // Antes do load() terminar, t() já responde com o pt-BR embutido
    // (evita mostrar chaves cruas em textos definidos durante a carga da página)
    this._strings = EMBEDDED_LOCALES[DEFAULT_LOCALE] || {};
    this._meta    = {};
    this._all     = {};
    this._code    = localStorage.getItem(I18N_STORAGE_KEY) || DEFAULT_LOCALE;

    // Always pre-load embedded locales so they work offline/file://
    for (const [code, data] of Object.entries(EMBEDDED_LOCALES)) {
      this._all[code] = data;
    }
  }

  // Load all locales: fetch manifest to auto-discover, then load each
  async load() {
    const discovered = await this._fetchManifest();
    const toLoad = [...new Set([...KNOWN_LOCALES, ...discovered])];
    const promises = toLoad.map(code => this._loadLocale(code));
    await Promise.allSettled(promises);
    this._activate(this._code);
    return this;
  }

  // Fetch locales/manifest.json to discover available languages
  async _fetchManifest() {
    try {
      const res = await fetch(`${LOCALES_PATH}manifest.json`);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.locales) ? data.locales : [];
    } catch(e) {
      return []; // offline or file:// — fall back to KNOWN_LOCALES
    }
  }

  async _loadLocale(code) {
    // If already have a fetched (non-embedded) version, skip
    if (this._all[code] && !EMBEDDED_LOCALES[code]) return;
    try {
      const res = await fetch(`${LOCALES_PATH}${code}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      this._all[code] = data; // overwrite embedded with fresh file
    } catch(e) {
      // fetch failed (file:// or network error) — embedded fallback stays
      if (!this._all[code]) {
        console.warn(`[i18n] No locale for "${code}" — neither fetched nor embedded.`);
      }
    }
  }

  _activate(code) {
    if (!this._all[code]) {
      console.warn(`[i18n] Locale "${code}" not available, falling back to ${DEFAULT_LOCALE}`);
      code = DEFAULT_LOCALE;
    }
    const locale  = this._all[code];
    this._meta    = locale.meta || {};
    this._strings = locale;
    this._code    = code;
    localStorage.setItem(I18N_STORAGE_KEY, code);
  }

  async setLanguage(code) {
    if (!this._all[code]) await this._loadLocale(code);
    this._activate(code);
    this.applyToDOM();
  }

  // Get translated string with {variable} interpolation
  t(key, vars = {}) {
    const parts = key.split('.');
    let node = this._strings;
    for (const p of parts) {
      if (node == null) break;
      node = node[p];
    }
    if (node == null || typeof node === 'object') {
      return parts[parts.length - 1]; // return raw key segment as fallback
    }
    let str = String(node);
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
    }
    return str;
  }

  // Get an array node (e.g. narrator phrase pools). Returns [] when missing.
  list(key) {
    const parts = key.split('.');
    let node = this._strings;
    for (const p of parts) {
      if (node == null) break;
      node = node[p];
    }
    return Array.isArray(node) ? node : [];
  }

  specialName(code) { return this.t(`specials.${code}.name`); }
  specialDesc(code) { return this.t(`specials.${code}.desc`); }

  // Texto de erro vindo do servidor: traduz pelo código (errors.<code>);
  // sem código ou chave desconhecida, usa a mensagem original do servidor.
  errorText(code, fallback) {
    if (!code) return fallback || '';
    const val = this.t(`errors.${code}`);
    return val !== code ? val : (fallback || code);
  }

  // Translate all [data-i18n] and [data-i18n-placeholder] elements in DOM
  applyToDOM(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(el => {
      const val = this.t(el.dataset.i18n);
      if (val && val !== el.dataset.i18n.split('.').pop()) {
        el.textContent = val;
      }
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const val = this.t(el.dataset.i18nPlaceholder);
      if (val) el.placeholder = val;
    });
    // Textos com quebra de linha (<br>) — conteúdo vem só dos arquivos de locale
    root.querySelectorAll('[data-i18n-html]').forEach(el => {
      const val = this.t(el.dataset.i18nHtml);
      if (val && val !== el.dataset.i18nHtml.split('.').pop()) el.innerHTML = val;
    });
    root.querySelectorAll('[data-i18n-title]').forEach(el => {
      const val = this.t(el.dataset.i18nTitle);
      if (val && val !== el.dataset.i18nTitle.split('.').pop()) el.title = val;
    });
  }

  availableLocales() {
    return Object.entries(this._all).map(([code, data]) => ({
      code,
      name:    data.meta?.name    || code,
      flag:    data.meta?.flag    || '',
      version: data.meta?.version || '?',
    }));
  }

  get currentCode() { return this._code; }
  get currentMeta() { return this._meta; }
}

const i18n = new I18nEngine();
