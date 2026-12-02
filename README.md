# Plotwise

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Gnurt1923/plotwise/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Gnurt1923/plotwise/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

*One summer, forty beds, every day a choice.* An original gardening game for the desktop browser. Each day you get 30 actions to sow, water, pick and compost. Then you sleep, and the night's weather passes over the plot. Wet soil grows its crop and is still wet tomorrow; dry soil kills a crop in two nights. Every harvest takes some of the soil's richness. The calendar shows a three-day forecast and the crop the market wants each day, which sells for half again its price. The season ends on day 24, and your coins are your score.

![Plotwise, day 12](screenshots/1-midsummer.jpg)

| Crop | Nights | Seed | Sells | Quirk |
|---|---|---|---|---|
| Radish | 3 | 5 | 20 | loves cloudy nights |
| Lettuce | 4 | 8 | 30 | loves rain, bolts in a heatwave if the soil is not wet |
| Runner bean | 5 | 14 | 16 | regrows every 3 nights, gives richness back to the soil |
| Carrot | 6 | 10 | 46 | loves cloudy nights |
| Sunflower | 8 | 18 | 72 | grows double in a heatwave |
| Pumpkin | 11 | 30 | 135 | needs rich soil, drains it hard |

## Controls

Click a bed to use the tool in hand. Clicking a ripe crop picks it whatever you hold, and clicking a dead one clears it onto the compost. Click the well to refill the can, a seed row to take that seed, and **buy** to buy a packet. Click a basket slot to sell that crop, or use Sell all. Sleep ends the day.

Keyboard: WASD or arrows move over the beds, Space uses the tool, 1–4 pick a tool, Q/E step through the seeds, R refills, F sells all, Enter sleeps, and M mutes.

## Run it

```sh
node serve.ts                     # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in: copies game/ and screenshots/, writes dossier.json
```

The screenshots are real frames. `?shot=midsummer|early|morning|end&seed=7` plays the summer forward with the scripted gardener (`game/src/gardener.js`) through the same actions a player has, and paints that day. `shots.json` lists the scenes.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
