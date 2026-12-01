// unlock = nível em que o inimigo começa a aparecer; weight = frequência relativa
export const ENEMY_DEFS = {
  beetle:    { name: 'Besouro Voador',     hp: 1,   score: 10,   size: 46,  speed: 110, fps: 10, unlock: 1, weight: 4 },
  bee:       { name: 'Abelha da Floresta', hp: 1,   score: 15,   size: 40,  speed: 150, fps: 14, unlock: 2, weight: 3 },
  butterfly: { name: 'Borboleta Guardiã',  hp: 3,   score: 25,   size: 52,  speed: 90,  fps: 8,  unlock: 3, weight: 2 },
  dragonfly: { name: 'Libélula',           hp: 2,   score: 30,   size: 50,  speed: 170, fps: 12, unlock: 4, weight: 2 },
  nectar:    { name: 'Coletor de Néctar',  hp: 2,   score: 20,   size: 46,  speed: 100, fps: 8,  unlock: 5, weight: 2 },
  plant:     { name: 'Planta Voadora',     hp: 3,   score: 35,   size: 42,  speed: 80,  fps: 6,  unlock: 6, weight: 1.5 },
  mushroom:  { name: 'Cogumelo Voador',    hp: 8,   score: 50,   size: 62,  speed: 45,  fps: 5,  unlock: 6, weight: 1.2 },
  dryad:     { name: 'Dríade Fugitiva',    hp: 6,   score: 80,   size: 56,  speed: 60,  fps: 8,  unlock: 7, weight: 1.2 },
  boss:      { name: 'Comandante da Floresta', hp: 350, score: 5000, size: 150, speed: 60, fps: 4 },
};
