import type { StageId } from '../cube';

export const ptBR = {
  appName: 'ease-rubik',
  docTitle: (screenTitle: string) => `${screenTitle} - ease-rubik`,
  cubeLabel: 'Cubo mágico em 3D',
  tagline:'Resolva o cubo mágico, um passinho de cada vez.',
  home: {
    start: 'Começar',
    resume: 'Continuar de onde parei',
    grabCube: 'Pegue seu cubo e vamos juntos!',
  },
  setup: {
    title: 'Vamos preparar o cubo',
    holdTitle: 'Como segurar o cubo',
    holdBody:
      'Segure o cubo com o centro amarelo virado para cima e o centro verde virado para você. Sempre que um giro falar "direita", "esquerda", "cima", "baixo" ou "frente", é nesse jeito de segurar que ele vale.',
    scrambleIntro: 'Aperte "Embaralhar" e copie cada giro no seu cubo.',
    scramble: 'Embaralhar',
    ready: 'Estou pronto',
    doneHint: 'Igual ao da tela? Então vamos!',
    mismatchHint: 'Se o seu cubo ficou diferente, use "Giro anterior" e copie de novo com calma.',
  },
  step: {
    stepOf: (n: number, total: number) => `Passo ${n} de ${total}`,
    moveOf: (n: number, total: number) => `Giro ${n} de ${total}`,
    notStarted: 'Aperte "Tocar" para ver o primeiro giro.',
    nothingToDo: 'Esta parte já está pronta no seu cubo. Pode seguir em frente!',
    showNotation: 'Ver notação',
    notationLabel: 'Notação deste giro:',
    nextStage: 'Próximo passo',
    lastStage: 'Terminar',
    notSame: 'Meu cubo não ficou igual',
    help: {
      title: 'Sem problemas, acontece com todo mundo!',
      tips: [
        'Confira como você está segurando o cubo: centro amarelo para cima e centro verde virado para você.',
        'Volte um giro e confira se ele foi feito do lado certo.',
        'Veja este passo de novo, com calma.',
        'Se preferir, comece tudo de novo com um novo embaralhado.',
      ],
      goBack: 'Voltar um giro',
      replay: 'Ver este passo de novo',
      restart: 'Recomeçar tudo',
      close: 'Fechar ajuda',
    },
    centerCamera: 'Centralizar',
    legend: 'Horário é o sentido dos ponteiros do relógio, olhando de frente para aquela face.',
  },
  controls: {
    play: 'Tocar',
    pause: 'Pausar',
    resume: 'Continuar',
    again: 'Ver de novo',
    replay: 'Repetir',
    prev: 'Giro anterior',
    next: 'Próximo giro',
    speed: 'Velocidade',
    speedOption: (s: number) => `${String(s).replace('.', ',')}x`,
    group: 'Controles do giro',
  },
  finish: {
    title: 'Você conseguiu!',
    body: 'Seu cubo está resolvido. Que orgulho! Quer tentar de novo com outro embaralhado?',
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
      F: 'no sentido horário',
      B: 'no sentido horário',
    },
    anticlockwise: {
      U: 'para a direita',
      D: 'para a esquerda',
      L: 'para cima',
      R: 'para baixo',
      F: 'no sentido anti-horário',
      B: 'no sentido anti-horário',
    },
    turn: (face: string, direction: string) => `Gire a face ${face} ${direction}`,
    half: (face: string) => `Gire a face ${face} meia volta (duas vezes)`,
  },
  stages: {
    daisy: {
      title: 'A margarida',
      goal: 'Vamos colocar as quatro peças brancas de borda em volta do centro amarelo, como pétalas de uma flor.',
    },
    'white-cross': {
      title: 'A cruz branca',
      goal: 'Combine cada pétala com a cor do centro ao lado e leve para baixo, formando uma cruz branca.',
    },
    'white-corners': {
      title: 'Cantos brancos',
      goal: 'Coloque os quatro cantos brancos no lugar para completar a camada branca de baixo.',
    },
    'second-layer': {
      title: 'Camada do meio',
      goal: 'Encaixe as quatro peças da camada do meio, entre a camada branca e a amarela.',
    },
    'yellow-cross': {
      title: 'A cruz amarela',
      goal: 'Gire as peças de cima até aparecer uma cruz amarela.',
    },
    'yellow-edges': {
      title: 'Bordas amarelas',
      goal: 'Ajeite as bordas de cima para que as cores combinem com os centros das laterais.',
    },
    'yellow-corners-position': {
      title: 'Cantos amarelos no lugar',
      goal: 'Leve os quatro cantos amarelos para as posições certas, mesmo que ainda estejam girados.',
    },
    'yellow-corners-orient': {
      title: 'Últimos giros',
      goal: 'Vire cada canto amarelo até a face de cima ficar toda amarela. Quase lá!',
    },
  } satisfies Record<StageId, { title: string; goal: string }>,
};
