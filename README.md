# Syntaxia — Medieval Coding Web RPG

**Play Live Web Game:** https://floor2424.github.io/blahblahblah/

**Syntaxia** is a kid-friendly medieval fantasy coding Web RPG inspired by *Prodigy Math Game*. Players pick their guild track right on the Main Menu (**Python**, **Rust**, **C++**, or **AI Development**) and sail across a 5-island archipelago with impossible-to-get-lost golden wayfinding, illustrated Learning Scrolls, hands-on Practice Trials, Villager Side Quests, Web Audio sound effects, fullscreen/mobile touch D-pad controls, and turn-based spellcasting battles.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

## Modular Architecture

```text
src/
├── types/
│   └── game.ts                  # Complete TypeScript interfaces for tracks, missions, quests, items & combat
├── data/
│   ├── curriculums.ts           # 4 tracks, 16 Learning + Practice pairs, companion pets & Final Boss
│   └── questsAndItems.ts        # 5 islands, bridges, safe pathfinding graph, 5 side quests, 10 spells & 12 gear items
├── utils/
│   └── codeRunner.ts            # Sandboxed browser evaluator & kid-friendly error translator (Python, Rust, C++, AI)
├── context/
│   └── GameContext.tsx          # React Context + localStorage save slots, Quick Play Demo Hero & track switching
├── components/
│   ├── HeroAvatarSvg.tsx        # Dynamic SVG Hero (with visibly equipped Hat, Armor, Weapon, Shield & Pet) + Monsters
│   ├── MainMenuAuth.tsx         # Syntaxia crest portal, 4-track selector, 1-click Quick Play & Hero Customizer
│   ├── NavigationHUD.tsx        # Pinned Main Quest Banner, Guide Me!, Switch Track, Pet Tips & Fast-Travel World Map
│   ├── OverworldCanvas.tsx      # 60fps HTML5 2D Archipelago, WASD + Click-to-Auto-Walk, Compass & Golden Breadcrumbs
│   ├── MissionModal.tsx         # Illustrated Learning Scrolls, Warmups & Villager Side Quest Mini-Missions
│   ├── BattleArena.tsx          # Turn-based Spellcasting Combat Arena, Spell Editor & Pet Hints
│   └── ArmoryModal.tsx          # Royal Armory, Spellbook & Harbor Gold Shop
└── App.tsx                      # Root application shell
```
