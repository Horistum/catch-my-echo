// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

// Each entry contains a title and three increasingly explicit clues.
const copy = {
  crossing: [
    ['The Crossing','The dark strip stops before the left wall.','An echo moving at full speed can launch you over the strip.','For a safe finish, go all the way left, up past the gap, then right to the beacon.'],
    ['Přes průrvu','Tmavý pás končí před levou stěnou.','Rozjetá ozvěna tě při dotyku přenese přes průrvu.','Bezpečná cesta vede úplně doleva, nahoru nad průrvu a doprava k majáku.']],
  relay: [
    ['Hold the Door','The diamond and the door are connected.','Record the dot waiting on the diamond.','Stay on the plate until recording ends. During playback approach the door and cross when it opens.'],
    ['Podrž dveře','Kosočtverec na podlaze je spojený s dveřmi.','Nahraj čekání na desce s kosočtvercem.','Zůstaň na desce až do konce nahrávání. Při přehrávání čekej u dveří a projdi, jakmile se otevřou.']],
  pulse: [
    ['Pulse Run','Look for the arrows on the right bank.','The patrol turns back before the right bank. You can walk up that side at any time.','Record a short wait at the start. In playback go right to the wall, up to the top, then left to the beacon.'],
    ['Mezi pulzy','Najdi šipky na pravém břehu.','Hlídka se obrací ještě před pravým břehem. Tudy můžeš projít kdykoli.','Nahraj krátké čekání na startu. Pak vyraz s ozvěnou doprava až ke stěně, podél ní úplně nahoru a doleva k majáku.']],
  switchback: [
    ['Switchbacks','Read each horizontal wall before moving up.','The middle wall has its opening on the right.','Pass the bottom wall on the left, the middle one on the right, then follow the right edge past the top wall.'],
    ['Serpentiny','Před každým výjezdem se podívej, kde zeď končí.','Prostřední přepážka má průchod vpravo.','Spodní zeď objeď zleva, prostřední zprava a podél pravé stěny pokračuj nad horní přepážku.']],
  springwell: [
    ['Spring Well','An orange disc points across the gap.','The pad launches in the arrow direction regardless of your approach.','During playback roll up from below onto the centre of the pad, let it carry you across, then steer to the beacon.'],
    ['Pružina','Oranžový kotouč míří přes průrvu.','Odraz tě vystřelí ve směru šipky, ať přijedeš odkudkoli.','Při přehrávání najeď zespodu doprostřed kotouče, nech se přenést a až po přistání zamiř k majáku.']],
  sidewind: [
    ['Sidewind','The turquoise chevrons point east.','The dot drifts right even with your thumb lifted.','Go around the foot of the divider to its left side. Follow the far left edge across the current and up to the beacon.'],
    ['Boční tah','Tyrkysové šipky míří na východ.','Když zvedneš palec v poli, tečka dál táhne doprava.','Objeď spodní konec přepážky na levou stranu. U levé stěny vede cesta mimo proud až k majáku.']],
  hairline: [
    ['Hairline','One section of wall has a hairline crack.','A small cross in the lower right reacts to the live dot.','Touch the cross and pass through the middle of the wall. The left edge also stays open.'],
    ['Vlasová trhlina','V jedné části zdi uvidíš úzkou prasklinku.','Drobný křížek vpravo dole reaguje na živou tečku.','Přejeď přes křížek a projdi středem zdi. Kolem levého konce vede také volná cesta.']],
  slingshot: [
    ['Slingshot','The rift runs vertically this time.','The pad beside the start fires to the right.','Line up with the pad and enter it from the left. On landing, keep moving right toward the beacon.'],
    ['Prak','Tentokrát průrva vede svisle.','Odraz vedle startu míří doprava.','Srovnej se do výšky kotouče a najeď na něj zleva. Po přistání pokračuj doprava k majáku.']],
  sluice: [
    ['Sluice','Find the opening in the solid barrier.','The plate is below and to the right of the opening.','Record a long wait on the plate. During playback go directly toward the left-hand door and wait for it to open.'],
    ['Stavidlo','Najdi dveře v souvislé přepážce.','Ovládací deska leží pod dveřmi vpravo.','Nahraj dlouhé čekání na desce. Při přehrávání zamiř rovnou ke dveřím vlevo a počkej, až se otevřou.']],
  undertow: [
    ['Updraft','There is a break between the two dark pools.','The current above the break pulls north.','Take the middle opening, ride the field, then go right around the short upper wall.'],
    ['Vzestupný proud','Mezi dvěma tmavými tůněmi je mezera.','Proud nad mezerou tě táhne nahoru.','Projeď středem mezi tůněmi. Svez se polem a krátkou horní zeď objeď zprava.']],
  braid: [
    ['Braided Banks','Each bank reaches a different wall.','Change sides only on the dry strips.','Use the left opening at the bottom, the right opening in the middle and the left opening at the top.'],
    ['Pletené břehy','Každý pás zasahuje k jiné stěně.','Strany střídej až na pevné zemi mezi průrvami.','Spodní průrvu objeď vlevo, prostřední vpravo a horní zase vlevo.']],
  smugglers: [
    ['Smuggler’s Door','A long wall separates you from the beacon.','Look high on your side for a tiny cross.','Touch the upper-right cross and head left through the cracked section just below it. The bottom of the divider is also open.'],
    ['Pašerácká dvířka','Od majáku tě odděluje dlouhá zeď.','Hledej drobný křížek nahoře na své straně.','Dotkni se křížku vpravo nahoře a projeď doleva popraskaným dílem o řadu níž. Přepážku můžeš objet i spodem.']],
  corkscrew: [
    ['Double Spring','There are two launch lanes at different positions.','The lower spring clears the full-width gap.','Use the lower pad first. Beyond it go right around the block, then use the right bank or the upper spring.'],
    ['Dvojitý odraz','Dvě místa k odrazu neleží v jedné ose.','Spodní kotouč tě dostane přes první širokou průrvu.','Nejdřív použij dolní kotouč. Za ním objeď blok zprava a druhou průrvu překonej po pravém břehu nebo horním odrazem.']],
  counterweight: [
    ['Counterweight','The plate sits beyond the low wall on the left.','Start the recording with a trip to the plate and wait there.','At playback approach the centre door from below. After crossing it steer right against the westward pull.'],
    ['Protiváha','Deska je vlevo za spodní překážkou.','Při nahrávání dojeď k desce a zůstaň na ní stát.','Při přehrávání připluj zespodu ke středním dveřím. Za nimi zamiř doprava proti západnímu tahu.']],
  eddy: [
    ['Three Currents','Each turquoise band pulls in a different direction.','The north and south bands push toward the middle one.','Stay in the far-left clear lane to bypass all three bands. Return to the middle above the upper blocks.'],
    ['Tři proudy','Každý tyrkysový pás táhne jiným směrem.','Spodní a horní pás tě směrují k prostřednímu.','Chceš-li proudy objet, drž se úplně levé stěny a vrať se doprostřed až nad horními bloky.']],
  paperwall: [
    ['Paper Wall','The left pocket holds a tiny floor mark.','Explore it before crossing to the right of the divider.','Touch the mark, pass the small pools on the left and go through the cracked upper barrier toward the beacon.'],
    ['Papírová stěna','V levé kapse je drobná značka na podlaze.','Prozkoumej ji, dokud jsi vlevo od přepážky.','Přejeď přes značku, objeď tůně zleva a pokračuj otevřenou prasklinou v horní zdi směrem k majáku.']],
  ferry: [
    ['Ferry Landing','The wall below the spring has a clear right end.','A red patrol moves just past the landing.','Approach the spring from the right side of the low wall. Launch when the patrol moves left, then head right to the exit.'],
    ['Přívoz','Spodní zeď můžeš objet na pravém konci.','Hned za doskokem se pohybuje červená hlídka.','Přijeď ke kotouči zprava kolem spodní zdi. Vyraz, když hlídka odjíždí doleva, a po doskoku se drž vpravo.']],
  pinwheel: [
    ['Pinwheel','The two orange arrows point in different directions.','The lower spring points into the wall above it.','For a clean route, take the far-left edge around the horizontal bars and approach the beacon from below.'],
    ['Větrník','Dvě oranžové šipky míří různými směry.','Spodní odraz míří přímo proti zdi nad ním.','Pro bezpečný průjezd objeď vodorovné přepážky úplně vlevo a dojeď k majáku zespodu.']],
  crosscurrent: [
    ['Crosscurrent','The two streams pull in opposite directions.','The central trench can be bypassed along either edge.','Go up at the left edge of the trench. Once above the divider on the left, cross right toward the exit.'],
    ['Protiproud','Dva pásy tě táhnou opačným směrem.','Střední příkop má kolem obou konců pevnou zem.','Spodní proud objeď u levé stěny. Vyjeď až nad levou přepážku a pak přejeď doprava k cíli.']],
  latch: [
    ['High Latch','The exit is across the barrier from the plate.','Record the plate in the lower half and hold it to the end.','During playback approach on the right of the small block. Go up through the door and turn left for the exit.'],
    ['Horní západka','Deska leží na opačné straně přepážky než maják.','Nahraj čekání na desce ve spodní části až do konce záznamu.','Při přehrávání objeď malý blok zprava, projeď dveřmi nahoru a pak zahni doleva k cíli.']],
  seam: [
    ['The Seam','The upper wall has a seam near its right end.','Look between the lower blocks for the cross.','Touch the middle cross. Go right through the seam or take the open far-left edge, then turn toward the beacon.'],
    ['Šev','U pravého konce horní zdi je vidět šev.','Hledej křížek v prostoru mezi spodními bloky a zdí.','Aktivuj prostřední křížek. Projeď švem vpravo nebo kolem levého konce zdi a zamiř k majáku.']],
  longarc: [
    ['Long Arc','The rift cuts the entire room from north to south.','Record a pause, then a fast run to the right ending just before the lip.','On playback go immediately and stop with your centre just shy of the near edge. Let your echo launch you east, then go down to the beacon.'],
    ['Dlouhý oblouk','Průrva dělí celou místnost shora dolů.','Nahraj čekání a rychlý rozjezd doprava. Zastav ještě před průrvou.','Při přehrávání vyraz hned. Střed tečky zastav těsně před levým okrajem průrvy a nech se vystřelit doprava. Maják leží o řadu níž.']],
  foothills: [
    ['Foothills','The blocks leave a central pass.','A patrol crosses the pass above the lower eastward field.','Move through the centre while the patrol is away. The upper pair of blocks can be passed on the right.'],
    ['Podhůří','Bloky nechávají uprostřed průsmyk.','Nad spodním polem překřižuje průsmyk hlídka.','Projeď středem, když hlídka odjíždí. Horní dvojici bloků objeď zprava.']],
  splitlock: [
    ['Two Keys','The barrier has a door and a separate cracked panel.','The diamond on the right works with an echo. A cross on the left opens the other route.','For the hidden route touch the cross above and left of spawn, then head right below the barrier to the cracked panel.'],
    ['Dva klíče','Přepážka má dveře i samostatný popraskaný díl.','Deska vpravo funguje s ozvěnou. Křížek vlevo odhalí druhou trasu.','Pro skrytou cestu aktivuj křížek vlevo nad startem, pak jeď podél přepážky doprava k prasklině.']],
  ripple: [
    ['Twin Launch','Two pads reach the opposite bank.','The current below the central blocks nudges you west.','Choose the left pad. After landing keep left of the patrol and approach the beacon along the upper bank.'],
    ['Dvojí odraz','Na protější břeh vedou dva kotouče.','Spodní proud pod bloky tě posouvá na západ.','Použij levý kotouč. Po doskoku zůstaň vlevo mimo hlídku a k majáku dojeď po horním břehu.']],
  sidestep: [
    ['Side Step','The beacon is on the far side of a vertical trench.','Look for an arrow facing left on your own bank.','Go north past the wall on the right. Approach the left-pointing spring from the east, then steer up to the beacon.'],
    ['Úkrok','Maják leží za svislým příkopem.','Na tvém břehu je šipka mířící doleva.','Objeď překážku na pravém břehu. K levému odrazu přijeď zprava a po doskoku zatoč nahoru k majáku.']],
  vault: [
    ['The Vault','The square enclosure has a narrow opening at the bottom.','There is a mark on the floor inside it.','Enter from below, cross the mark and leave through the east wall. Follow the outside of the enclosure to the beacon.'],
    ['Trezor','Čtvercová ohrada má dole úzký vstup.','Uvnitř je malá značka na podlaze.','Vjeď spodem, přejeď značku a otevřenou východní stěnou vyjeď ven. K majáku pokračuj vně ohrady.']],
  turnstile: [
    ['Turnstile','The plate is one row below the door.','Park your recording on the plate to keep the door open.','During playback go north to the door. Once through, leave the eastward field above it before turning toward the beacon.'],
    ['Turniket','Deska leží o řadu níž než dveře.','Zaparkuj nahrávku na desce a nech ozvěnu držet dveře otevřené.','Při přehrávání jeď nahoru ke dveřím. Za nimi vyjeď z pole, které táhne doprava, a zamiř k majáku.']],
  weir: [
    ['Hidden Weir','A spring spans the water. Above it is a second barrier.','A faint mark in the lower-right pocket opens that upper barrier.','Touch the mark before launching. Land, then cut through the crack or go around the right end while the patrol moves away.'],
    ['Skrytý jez','Odraz tě přenese přes vodu. Nad ní je ještě jedna přepážka.','Nenápadná značka vpravo dole otevírá průchod horní přepážkou.','Nejdřív přejeď značku, pak použij odraz. Za vodou projdi prasklinou nebo kolem pravého konce ve chvíli, kdy hlídka odjíždí.']],
  glassbridge: [
    ['Glass Bridge','The middle of the dark band has a two-tile bridge.','The lower-right cross opens the cracked upper wall.','Activate the cross, cross the bridge in the middle and steer against the westward pull toward the cracked wall.'],
    ['Skleněný most','Uprostřed tmavého pásu je most široký dvě políčka.','Křížek vpravo dole otevře popraskanou horní zeď.','Přejeď přes křížek, pak přes prostřední most. Za ním koriguj tah doleva a zamiř k prasklině.']],
  centrifuge: [
    ['Centrifuge','The two long currents pull toward the central blocks.','After escaping the lower current, watch the patrol in the upper half.','Pass through the far-left lane. Stay by the wall until you are level with the beacon, then turn right.'],
    ['Odstředivka','Dva dlouhé proudy tě směrují k prostředním blokům.','Za spodním proudem sleduj hlídku v horní části.','Vjeď do krajní levé uličky. Drž se u stěny až do výšky majáku, pak zahni doprava.']],
  lastlock: [
    ['Final Lock','The diamond is on the left below the flowing lane.','During recording cross to the diamond and let the tape finish there.','During playback head for the middle door. Beyond it stay between the vertical walls, go past their upper ends and turn right.'],
    ['Poslední zámek','Kosočtverec je vlevo pod proudem.','Při nahrávání přejeď k desce a nech na ní nahrávku doběhnout.','Při přehrávání zamiř ke středním dveřím. Za nimi jeď mezi svislými stěnami až nad jejich konce a zahni doprava.']],
  afterglow: [
    ['Afterglow','Save your echo launch for the full-width gap.','Record a wait and a northbound sprint; brake before the lip. Arrive there first on playback.','After the jump drift left to the cross. Cross the cracked wall or go up along the left edge, then approach the beacon beyond the patrol.'],
    ['Dosvit','Odraz od ozvěny si schovej na průrvu přes celou šířku.','Nahraj čekání a rozjezd nahoru, před krajem zabrzdi. Při přehrávání dojeď ke kraji jako první.','Po doskoku jeď doleva ke křížku. Projeď prasklinou nebo kolem levého kraje zdi a za hlídkou zamiř k majáku.']]
};
export function roomCopy(room,lang) {
  const [title,...hints]=copy[room.id][lang==='cs'?1:0];
  return {title,hints};
}
