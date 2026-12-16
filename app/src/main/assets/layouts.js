// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// Rows run north to south. A/X are start/exit, # wall, ~ gap, P/D plate/door.
// Arrows are spring pads, uppercase compass letters are gravity fields.
// A star unveils the cracked wall (?) for the rest of this take.
const designs = [
  ['switchback', '.....X.. ........ .######. ........ ######.. ........ ..###### .A...... ........'],
  ['springwell', '........ .....X.. ........ ........ ~~~~~~~~ ...^.... ........ ...A.... ........'],
  ['sidewind', '........ .X..#... ....#... ....#... .EEEEE.. .EEEEE.. ....#... ....#.A. ........'],
  ['hairline', '........ .X...... ........ .###?### ........ ...##... .......* .....A.. ........'],
  ['slingshot', '...~.... .A>~..X. ...~.... ...~.... ...~.... ...~.... ...~.... ...~.... ...~....'],
  ['sluice', '........ .X...... ........ ........ ##D##### ........ .....P.. .A...... ........'],
  ['undertow', '........ ......X. ..###... ..NNN... ..NNN... ..NNN... .~~..~~. ....A... ........'],
  ['braid', '........ ..X..... ..~~~~~~ ........ ~~~~~~.. ........ ..~~~~~~ ...A.... ........'],
  ['smugglers', '...#.... .X.#..*. ...?.... ...#.... ...#.... ...#.##. ...#.... .....A.. ........'],
  ['corkscrew', '........ .X...... ~~~~~~.. .....^.. ..####.. ........ ~~~~~~~~ ....^... .A......'],
  ['counterweight', '........ ......X. ........ ...WWW.. ###D#### ........ .P..###. ......A. ........'],
  ['eddy', '........ ...X.... .##..##. ..SSSS.. ..EEEE.. ..NNNN.. .##..##. ...A.... ........'],
  ['paperwall', '........ ......X. .##?###. ....#... .~~.#... ....#... .*..#... ..A..... ........'],
  ['ferry', '........ ......X. ........ ~~~~~~~~ .....^.. .####... ........ ........ ...A....'],
  ['pinwheel', '........ .X...#.. .....#.. .###.#.. ...<.... .###.##. .....^.. ...A.... ........'],
  ['crosscurrent', '........ ......X. .#...... .#WWWW.. ..~~~~.. ..EEEE#. ......#. .A...... ........'],
  ['latch', '........ ..X..... ........ #####D## .###.... ........ ....P... .A...... ........'],
  ['seam', '........ ...X.... .#...#.. .#####?. ....*... .##..##. ........ .A...... ........'],
  ['longarc', '....~... .A..~... ....~.X. ....~... ....~... ....~... ....~... ....~... ....~...'],
  ['foothills', '........ ......X. ....##.. ..WW.... ##....## ....EE.. ..##.... .A...... ........'],
  ['splitlock', '........ .....X.. ........ ##D###?# ........ .*..#... ....#P.. ..A..... ........'],
  ['ripple', '........ ..X..... ..NNN... ~~~~~~~~ .^....^. ...##... .WWW.... ...A.... ........'],
  ['sidestep', '...~.... .X.~.... ...~<... ...~.... ...~.##. ...~.... ...~.... ...~..A. ...~....'],
  ['vault', '........ ......X. .#####.. .#...#.. .#.*.?.. .#...#.. .##.##.. ...A.... ........'],
  ['turnstile', '........ ...X.... ......#. .EEE..#. ####D### .....P.. .#...... .#..A... ........'],
  ['weir', '........ .X...... .##?#... ~~~~~~~~ .....^.. ...#.... ...#..*. ...#..A. ...#WWW.'],
  ['glassbridge', '........ .....X.. .###?##. ....WW.. ~~..~~~~ ..EE.... ..##..*. ...A.... ..#####.'],
  ['centrifuge', '........ .X...... .#..SS.. .#..SS.. ..##.... ...NN.#. ...NN.#. .....A.. ........'],
  ['lastlock', '........ .....X.. .#..#... .#..#... ###D#### ....EEE. .P...... .....A.. ........'],
  ['afterglow', '........ .....X.. ..SS.... .###?##. .*..EEE. ~~~~~~~~ ........ ...A.... ........']
];


const directions = { N:[0,-1], S:[0,1], E:[1,0], W:[-1,0], '^':[0,-1], v:[0,1], '>':[1,0], '<':[-1,0] };
const patrols = {
  ferry:[[2.0, 5.3, 2.2, 3.3]], foothills:[[1.3,3.5,3.45,3.4]],
  ripple:[[2.5,5.6,1.95,3.1]], weir:[[2,4.6,1.65,3.2]],
  centrifuge:[[2.0,5.3,1.55,3.0]], afterglow:[[2.8,6.1,1.45,3.2]]
};

function decode([id, plan]) {
  const rows = plan.split(' ');
  const room = {id, walls:[], gaps:[], pads:[], gravity:[], secretWalls:[], hazards:[]};
  rows.forEach((row,y) => {
    for (let x=0; x<row.length; x++) {
      const mark=row[x], cell={x,y,w:1,h:1};
      if (row.length!==8 || rows.length!==9) throw Error('Invalid dimensions in '+id);
      const middle={x:x+.5,y:y+.5};
      if (mark==='A') room.spawn=middle;
      else if (mark==='X') room.exit={...middle,r:.42};
      else if (mark==='#') room.walls.push(cell);
      else if (mark==='~') room.gaps.push(cell);
      else if (mark==='D') room.door=cell;
      else if (mark==='P') room.plate={x:x+.1,y:y+.1,w:.8,h:.8};
      else if (mark==='?') room.secretWalls.push(cell);
      else if (mark==='*') room.trigger={...middle,r:.35};
      else if (directions[mark]) {
        const [dx,dy]=directions[mark];
        if ('^v<>'.includes(mark)) room.pads.push({x:x+.22,y:y+.22,w:.56,h:.56,dx,dy});
        else room.gravity.push({...cell,dx,dy});
      } else if(mark!=='.') throw Error('Unknown tile '+mark+' in '+id);
    }
  });
  room.hazards=(patrols[id]||[]).map(([x1,x2,y,period])=>({x1,x2,y,period,r:.26}));
  return room;
}
export const extraRooms = designs.map(decode);
