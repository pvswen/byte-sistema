// Block 1 verifies shared controls; application-specific missions follow in Blocks 2–5.
export function createProofPhases(module) {
  const topic = String(module?.topic?.name || module?.topic || module?.title || 'este módulo');
  return [{
    id: `${module?.id || 'module'}-preparacao`,
    title: 'Preparação: ' + topic,
    instruction: `Vamos preparar os controles para aprender sobre ${topic}. Mova Byte até o alvo e pressione Enter ou Ação para confirmar.`,
    width: 640,
    height: 320,
    start: { x: 60, y: 140 },
    goal: { x: 550, y: 120, w: 64, h: 80 },
    obstacles: [],
    mode: 'free',
    speed: 180
  }];
}
