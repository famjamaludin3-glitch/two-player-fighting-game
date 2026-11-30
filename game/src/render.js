// Drawing: stage, then fighters, then particles, then the HUD.
// One entry point, drawGame, used by the live page and by shots.
import { drawStage } from './stage.js';
import { drawCombatant } from './fighters.js';
import { drawHud, drawTitleScreen, drawWinnerScreen } from './hud.js';

export function drawGame(ctx, game, frame) {
  ctx.save();
  // Screen shake while a heavy hit still rings.
  if (game.tremor > 0.5) {
    ctx.translate((Math.random() - 0.5) * game.tremor, (Math.random() - 0.5) * game.tremor);
  }
  drawStage(ctx, frame);
  if (game.screen === 'title') {
    // Both fighters posing on the stage behind the title panel.
    drawCombatant(ctx, { ...game.p1, state: 'idle', age: frame, x: 470, facing: 1 });
    drawCombatant(ctx, { ...game.p2, state: 'idle', age: frame, x: 810, facing: -1 });
    drawTitleScreen(ctx, frame);
  } else {
    drawCombatant(ctx, game.p1);
    drawCombatant(ctx, game.p2);
    game.particles.draw(ctx);
    drawHud(ctx, game);
    if (game.phase === 'matchEnd') drawWinnerScreen(ctx, game);
  }
  ctx.restore();
}
