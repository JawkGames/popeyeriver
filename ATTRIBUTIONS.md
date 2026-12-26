# Popeye River

## Art and code

JawkGames supplied Popeye character artwork from JawkGames/popeyelander (assets/src/hero.png) and JawkGames/popeyedefender (assets/src/hero.png and poses.png). Portrait and aircraft cutouts come from those hero sheets. The new transparent river sheet uses the three studio references and OpenAI image generation. Character reference: E. C. Segar, Thimble Theatre (1929). The tiles, cover scenery and Lilita One lettering are generated locally by tools/sprites.mjs. Platform, audio and Android utilities adapted from JawkGames/popeyelander.

- Phaser 4.3.0, Phaser Studio, MIT. See lib/LICENSE.md.
- Lilita One by Juan Montoreano, SIL Open Font License 1.1 via @fontsource/lilita-one. See lib/Lilita-OFL.txt.

## Audio

The sound effects use [Wyzowl SFX Kit](https://github.com/wyzowl/sfx-kit), CC0 1.0, from the studio Ogg library in JawkGames/popeyedefender, originally converted for JawkGames/popeyedigdog (04d817484f50111b106ed4417ac87ad1d29a677d).

| Ogg Vorbis file | Use | Source or processing |
| --- | --- | --- |
| click.ogg | Buttons | interface/click-button-medium |
| clear.ogg | Bridge clear | notifications/notification-success-fanfare |
| pickup.ogg | Spinach and bonus | notifications/notification-success-sparkle |
| pop.ogg | Fuel | pops/pop-large-bubble |
| die.ogg | Low fuel | notifications/notification-failure-fall |
| motor.ogg | Engine loop | impacts/impact-medium-firm, slowed, filtered and looped |
| crash.ogg | Player crash | impacts/impact-medium-firm and pops/pop-large-bubble, slowed and layered with echo |
| shot.ogg | Rapid fire | pop.ogg at 2.2× speed |
| boom.ogg | Enemy explosion | crash.ogg at 1.35× speed |
| bridge.ogg | Bridge collapse | crash.ogg at 0.62× speed |

Music is orbit.ogg, the studio's original 32-second instrumental loop made with OpenAI Sound for Popeye Rocks and reused from JawkGames/popeyedefender. This track is separate from the CC0 effects.
