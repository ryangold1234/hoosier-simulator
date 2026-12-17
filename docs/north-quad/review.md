# Guided walk and fix log

Use Node 22.12+ and a fresh directory. The two ports run independent builds and independent browser saves. The review panel only loads on these review servers.

```sh
git clone --branch feature/quad-integration https://github.com/ryangold1234/hoosier-simulator.git quad
cd quad
git worktree add --detach ../gables origin/feature/gables
npm ci
npm run build
(cd ../gables && npm ci && npm run build)
node scripts/review.mjs ../gables
```

Open [North quad](http://127.0.0.1:4300/) or [BuffaLouie’s](http://127.0.0.1:4301/). For only the quad, skip the Gables steps and run `node scripts/review.mjs`. For an unmodified Gables preview run `npm run dev -- --port 5173` in the Gables checkout and open [the dining room](http://localhost:5173/?place=GABLES).

## At each stop

1. Walk using WASD and drag to look. Click the panel heading to collapse it. Use **Reset view** to return to the starting pose. During a meal this returns to the doorway and may reset the order.
2. Check shape, scale, signs, collisions and lighting. Mark **Pass** or **Flag** in afternoon, switch to **Night** and repeat. In Gables, repeat the full meal route at night. Use **Next** only when ready. The menu jumps to any stop. A reload returns to the numbered stop, without restoring an unfinished order.
3. Start each flag with **Blocker** for a broken route, **Major** for wrong geometry or **Polish** for a visual detail. Record what happened and what you expected. Take a screenshot if useful. One note is saved per stop per light setting in this browser. Reflag to edit it.
4. Use **Report** to download the JSON for each build. Send the reports and screenshots in chat. Camera, room, time and FPS are included. Nothing uploads automatically.
5. Fix blockers first on the affected branch. Run npm test and npm run build, reload the same server and use **Recheck** to cycle flagged stops with the original lighting. Walk back to the recorded angle, check adjacent stops, then pass or revise the flag. Export before overwriting a result.

## Quad route

- [ ] 1–3 Prebys entrance, northeastern lot and Fee garage. From stop 1 walk east just right of the green pole through the double doors, turn left into the Prebys foyer and retrace your steps. Check floating tires, open decks, monument and 6′-10″ clearance sign.
- [ ] 4–5 Heating plant and BL411. Confirm the stacks, silo and the chilled-water placement south of 13th against future photos.
- [ ] 6–8 Fee bridge, Woodlawn gates and Eagleson endpoint. Allow up to 210 seconds for a train. Observe two units and 14 cars. The surveyed track ends west of Eagleson.
- [ ] 9–12 East canopy, red courtyard, west paths and Cox. Walk the paths and look for trees blocking sightlines or pavement.
- [ ] 13–16 Hodge bay and arcade, bridge exterior and interior, then Aron. Verify both ends join the buildings and only the bridge has a scrolling quote strip. Leave the 139-foot span pending photos.

## PR #4 visual pass

Repeat in afternoon and after dark. Compare with the [PR #4 images](https://github.com/ryangold1234/hoosier-simulator/tree/feature/gables/docs/gables) and the filtered Bloomington references. Six risers, furniture, artwork and layout are estimates. Menu boards are illustrative.

- [ ] 1 Indiana Avenue south of Starbucks. Check white Tudor brickwork, triple red gables, circular crest, amber glazing, patio umbrellas and neon against facade.jpg and neon.jpg.
- [ ] 2 Press E to enter. Check the timber divider, right-hand stairs, railing and landing fork against dining.jpg and landing.jpg.
- [ ] 3 Walk both ways. Check brick memorabilia, team displays, pennants, TVs, red seating, stained glass, paper towels and condiments. Test booth and stair collisions.
- [ ] 4 Read the boards and order the $15.95 Becker Double Decker. Check both patties, egg, bacon, pepperjack and SouthernQ against counter.jpg and pickup.jpg.
- [ ] 5 Inspect the branded bun, blue Established 1987 liner and curly fries. Pick up, sit, take four bites and verify shrinking portions and journal unlock. Compare bite0.jpg and bite2.jpg.
- [ ] 6 Stand, order Mendoza, pick up, sit and finish. Exit and re-enter with E. Verify journal persistence.
- [ ] 7 Check neon glow, interior light, umbrella clipping and FPS. Return to stop 2 for the night meal pass.
