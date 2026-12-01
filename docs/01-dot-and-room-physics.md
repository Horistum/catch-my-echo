# Part 1 · Dot, echo and room physics

Catch My Echo is a portrait Android game played with one thumb. First, guide the dot through a room and record a short route. Then start again alongside its echo. A pause in the recording can hold a door open. Catch the echo during a fast run and it can carry you across a gap.

This document describes the original 0.1 prototype. The pilot grants three retries after the initial attempt in each room. A fourth failure offers a rewarded video or a campaign restart. See the README for the campaign rules. The numbers below are starting values for a playtest. Distances use room tiles and durations use simulation time, so a larger screen or faster display gives the same reach.

## Moving the dot

The room is viewed from above. The dot is a circle with a radius of 0.20 tiles. On touch-down anywhere on the playfield, the game places a temporary stick under the thumb. Dragging away from that point sets the direction and target speed. The stick reaches full speed at a displacement of 40 Android dp. The first 6 dp request zero speed. Between 6 and 40 dp, speed increases linearly. Lifting the thumb applies the brake. A new touch establishes a new stick origin. Only the first playfield pointer controls movement until it lifts.

| Property | Prototype value | What the player feels |
| --- | --- | --- |
| Maximum running speed | 4 tiles/s in any direction | A diagonal covers the same distance as a straight run. |
| Acceleration and steering | Move the velocity vector toward the target by at most 24 tiles/s² | Full speed takes about 0.17 s from rest. Reversing direction takes longer than a small correction. |
| Braking at zero input | 32 tiles/s² | Releasing at full speed stops the dot in about a quarter of a tile. |
| Solid contact | Remove inward velocity along the surface normal | A head-on impact stops the dot. An oblique impact lets it slide along the wall. |

Floor has uniform grip. The outer boundary and closed doors behave like walls. The dot's centre determines whether it is over a gap. Its full circle collides with walls, doors and hazards. Visual stretching, trails and shadows leave that circle unchanged.

## Recording and playing the echo

1. **Survey.** The room waits at its starting state. The player can inspect the route and see how any plates, doors and moving hazards fit together before choosing **Record**.
2. **Record.** The room clock starts when the player taps **Record**. Capture the start pose, then the dot's resolved position and velocity at each physics step, including time spent standing still. If a collision changes direction within a step, keep that turning point so the echo follows the same slide. **Finish** seals the recording early, or it seals automatically at 6 seconds. A fall or hazard hit discards the unfinished take and returns to Survey. The exit stays inactive during recording.
3. **Set up playback.** Restore the room and dot to their starting state. Show the recorded route, direction arrows and the duration of any stops. The room waits for **Play**. A playthrough can start with the player's thumb off the stick, which makes a deliberate initial wait possible.
4. **Play.** The live dot and the echo start together. The echo follows the recorded poses once, while the player steers the live dot freely. It can press a plate even if a door or hazard now crosses its route. It disappears at the recorded end time. Contact on the last segment still counts, then the room checks plate occupancy with the echo removed. A recorded stop lasts exactly as long as the recorded wait. The live dot can finish the room after the echo disappears.
5. **Retry or re-record.** After a failed playthrough, **Retry** immediately starts playback from time zero with the same recording. **Record again** returns to Survey and clears the previous take. Completing the exit ends the attempt and offers a replay. Both restart paths reset the dot's velocity, catch state, plates, doors and hazard phase.

## What happens on a catch

Draw the live dot as a filled disc and its echo as a ring. They share a spawn, so a catch becomes available only after the two circles have fully separated. A catch is checked on entry into contact, when the distance between centres first reaches their combined radii (0.40 tiles). A moving echo gives the live dot its velocity along the recorded segment at that instant, replacing the live velocity. Continued overlap never triggers a second entry. Contact with a stationary echo leaves movement alone. Each playback permits one transfer. The echo continues its route and can still hold a plate after a catch.

| Echo speed at contact | Effect on the live dot |
| --- | --- |
| Zero | The player can pass through or wait on the echo. The catch remains available for a later moving contact after separation. |
| Above zero and below 3 tiles/s | Glide on the floor in the copied direction at the copied speed for 0.10 s. A wall ends the glide and a gap causes a fall. Steering resumes when the glide ends. |
| At least 3 tiles/s | Launch in the copied direction at the copied speed for 0.30 s. A short arc and a ground shadow indicate flight. Steering resumes on landing. |

During flight the dot clears gaps. A solid impact ends flight at the point of contact and applies the usual wall response. If the centre is over a gap when flight ends, the dot falls. Moving hazards remain dangerous throughout flight. At full speed on a clear path, the launch covers 1.20 tiles measured from the **live dot's centre at contact**. This gives level designers a distance they can lay out and players a jump they can learn.

## How the room reacts

| Object | Rule | Visible cue |
| --- | --- | --- |
| Pressure plate | Active while the centre of the grounded live dot or the echo lies inside it. Either occupant keeps it active. Leaving or disappearing releases it. | The plate sinks and a line to its door lights up. |
| Linked door | Opens while its plate is active. When released, it waits for the live circle to clear the doorway before closing. | Door panels retract. While closure is pending, the frame pulses. |
| Moving hazard | Follows its authored path from the same starting phase on every take. Touching it ends the live attempt. | Show the path and direction, including while the room waits. |
| Gap | A grounded live centre entering a gap falls immediately. Flight can cross the gap. | An outlined lip marks the start and end of safe floor. |
| Exit | Completes playback when the live centre enters the exit on safe ground. | A distinct exit outline lights up during playback. |

Advance physics in fixed 1/60 s steps. First apply the door state computed at the end of the previous step. Sample input and advance both paths and the moving hazards on the room clock. Resolve contacts in time order along the swept paths, including contacts between moving circles. A catch changes the remainder of the live dot's path in that step. At the exact same instant, resolve solid contact first, a hazard hit second, an eligible catch third, and ground support before exit completion. The new flight state therefore counts if a catch coincides with the gap lip. Finally evaluate plate occupancy using the resulting positions and queue door changes for the next step. A door that would enclose the live dot stays open.

Pause or backgrounding freezes the simulation, the recording, flight and hazard timers together, and clears touch input. Resuming starts with the thumb released. Rendering may interpolate poses. A long frame must preserve the simulated path and contact checks.

## First room and acceptance checks

Give the first room a safe walking route around a gap and a short jump across it to the same exit. Leave open floor beside the launch lane so the player can approach their echo from the side. A player can record a one-second wait at spawn followed by a straight run toward the lip, then stop on dry floor. During playback, that one-second head start lets the player take a side lane, meet the echo just before the lip and launch across. The echo itself stays on the near bank. The safe route lets someone see the goal, finish, and return to try the shortcut.

| Try this | Expected result |
| --- | --- |
| Run directly into a wall, then steer diagonally along it. | The dot stops at one radius from the wall, then slides along it without bouncing or passing through the corner. |
| Start playback and follow the echo exactly from spawn. | The overlap at spawn spends no catch. After separating, a later moving contact transfers velocity once. |
| Record a two-second wait on a plate, then leave it. Walk through its door during playback. | The echo opens the door for the recorded occupancy interval, within one physics step. If the live dot is still in the doorway on release, it can clear the threshold. |
| Meet a 4 tiles/s echo moving perpendicular to the lip toward the far bank, with the live centre 0.20 tiles before a 0.80-tile gap. | The 1.20-tile launch lands 0.20 tiles beyond the far lip. The same catch over a 1.10-tile gap lands short and fails. |
| Cross a gap on foot or hit a moving hazard in flight. Tap Retry. | The dot returns to spawn with the same echo. The hazard repeats its original timing. |
| Finish a recording on a plate, then run playback to the end while the live dot is elsewhere. | The echo disappears, the plate releases and the unobstructed door closes on the next step. |
| Pause mid-flight and leave the app in the background for ten seconds. Repeat the same timed inputs at 30 and 120 Hz rendering. | Resuming preserves the remaining flight time. Both refresh rates give the same landing, door state and outcome. |
