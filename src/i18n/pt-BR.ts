import type { StageId } from '../cube';

export const ptBR = {
  appName: 'ease-rubik',
  docTitle: (screenTitle: string) => `${screenTitle} - ease-rubik`,
  cubeLabel: 'Cubo mágico em 3D',
  tagline: 'Resolva o cubo mágico, um passinho de cada vez.',
  home: {
    start: 'Começar',
    resume: 'Continuar de onde parei',
    grabCube: 'Pegue seu cubo e vamos juntos!',
  },
  setup: {
    title: 'Vamos preparar o cubo',
    holdTitle: 'Como segurar o cubo',
    holdBody:
      'Deixe o centro amarelo para cima e o verde virado para você. Direita, esquerda e frente valem assim.',
    scrambleIntro: 'Aperte “Embaralhar” e copie cada giro no seu cubo.',
    scramble: 'Embaralhar',
    ready: 'Estou pronto',
    doneHint: 'Igual ao da tela? Então vamos!',
    mismatchHint: 'Se o seu cubo ficou diferente, use “Anterior” e copie de novo com calma.',
  },
  step: {
    stepOf: (n: number, total: number) => `Passo ${n} de ${total}`,
    moveOf: (n: number, total: number) => `Giro ${n} de ${total}`,
    notStarted: 'Aperte “Tocar” para ver o primeiro giro.',
    nothingToDo: 'Esta parte já está pronta no seu cubo. Pode seguir em frente!',
    showNotation: 'Ver o código do giro',
    notationLabel: 'Código deste giro:',
    nextStage: 'Próximo passo',
    lastStage: 'Terminar',
    notSame: 'Meu cubo não ficou igual',
    help: {
      title: 'Sem problemas, acontece com todo mundo!',
      tips: [
        'Confira como você segura o cubo: amarelo para cima e verde para você.',
        'Volte um giro e confira se ele foi feito do lado certo.',
        'Veja este passo de novo, com calma.',
        'Se preferir, comece tudo de novo com outra mistura.',
      ],
      goBack: 'Voltar um giro',
      replay: 'Ver este passo de novo',
      restart: 'Recomeçar tudo',
      close: 'Fechar ajuda',
    },
    centerCamera: 'Centralizar',
    legend: 'Os ponteiros do relógio giram para a direita, olhando de frente para aquele lado.',
  },
  controls: {
    play: 'Tocar',
    pause: 'Pausar',
    resume: 'Continuar',
    again: 'Repetir',
    replay: 'Repetir',
    prev: 'Anterior',
    next: 'Próximo',
    speed: 'Velocidade',
    speedOption: (s: number) => `${String(s).replace('.', ',')}x`,
    group: 'Controles do giro',
  },
  finish: {
    title: 'Você conseguiu!',
    body: 'Seu cubo está resolvido. Parabéns, que orgulho! Quer tentar outra vez?',
    restart: 'Resolver de novo',
  },
  moves: {
    faces: {
      U: 'de cima',
      D: 'de baixo',
      L: 'da esquerda',
      R: 'da direita',
      F: 'da frente',
      B: 'de trás',
    },
    // Direction of a clockwise turn (looking at that face), in plain words.
    clockwise: {
      U: 'para a esquerda',
      D: 'para a direita',
      L: 'para baixo',
      R: 'para cima',
      F: 'como os ponteiros do relógio',
      B: 'como os ponteiros do relógio',
    },
    anticlockwise: {
      U: 'para a direita',
      D: 'para a esquerda',
      L: 'para cima',
      R: 'para baixo',
      F: 'ao contrário dos ponteiros do relógio',
      B: 'ao contrário dos ponteiros do relógio',
    },
    turn: (face: string, direction: string) => `Gire o lado ${face} ${direction}`,
    half: (face: string) => `Gire o lado ${face} meia volta (duas vezes)`,
  },
  stages: {
    daisy: {
      title: 'A margarida',
      goal: 'Ponha as peças brancas em volta do centro amarelo, como pétalas.',
    },
    'white-cross': {
      title: 'A cruz branca',
      goal: 'Combine cada pétala com a cor do lado e desça para formar a cruz.',
    },
    'white-corners': {
      title: 'Cantos brancos',
      goal: 'Encaixe os quatro cantos brancos para completar a parte de baixo.',
    },
    'second-layer': {
      title: 'Peças do meio',
      goal: 'Encaixe as quatro peças do meio, entre a parte branca e a amarela.',
    },
    'yellow-cross': {
      title: 'A cruz amarela',
      goal: 'Gire as peças de cima até aparecer uma cruz amarela.',
    },
    'yellow-edges': {
      title: 'Laterais amarelas',
      goal: 'Ajeite as peças de cima para as cores combinarem com os lados.',
    },
    'yellow-corners-position': {
      title: 'Cantos amarelos no lugar',
      goal: 'Leve os cantos amarelos aos lugares certos, mesmo girados.',
    },
    'yellow-corners-orient': {
      title: 'Últimos giros',
      goal: 'Vire cada canto amarelo até o topo ficar todo amarelo. Quase lá!',
    },
  } satisfies Record<StageId, { title: string; goal: string }>,
};
