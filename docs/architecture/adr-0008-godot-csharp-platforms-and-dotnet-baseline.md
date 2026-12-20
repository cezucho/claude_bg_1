# ADR-0008: Godot 4.6 + C# for PC and Android, .NET 10 Baseline

## Status

Accepted (2026-12-20)

## Date

2026-12-20

## Last Verified

2026-12-20. Verified with Godot 4.6.3 mono, the .NET 10.0.405 SDK, build-tools 35.0.1 and a Xiaomi Redmi
Note 13 Pro.

## Decision Makers

User (project owner) + Claude (technical-director domain)

## Summary

The game ships on **PC (Steam/Epic) first and Android next**, both from one **Godot 4.6 + C#** codebase.
The project's .NET baseline moves from ".NET 8+" to **.NET 10**. The one exception is the Android build,
which Godot 4.6 pins to **net9.0**. The engine-free rules library therefore builds for both `net10.0`
and `net9.0`.

A hands-on test (`prototypes/godot-android-test/`, D-101) gave these results:

- the export produced a working, signed arm64 APK;
- a real phone gave **bit-identical** results to the desktop;
- the AI-style search of 1,800 battles took ~110 ms on a mid-range phone, against ~90 ms on the desktop;
- touch input works.

## Engine Compatibility

| Field | Value |
|---|---|
| **Engine** | Godot 4.6 (tested on 4.6.3-stable mono) · C# (.NET 10; Android build on net9.0) |
| **Domain** | Core / Platform |
| **Knowledge Risk** | **MEDIUM**. The official docs and the export itself still call C# on Android "experimental". The behaviour below was observed directly, not taken from docs. |
| **References Consulted** | Godot docs: [Exporting for Android (4.6)](https://docs.godotengine.org/en/4.6/tutorials/export/exporting_for_android.html), [C# basics (4.7)](https://docs.godotengine.org/en/4.7/tutorials/scripting/c_sharp/index.html), [C# basics (latest)](https://docs.godotengine.org/en/latest/tutorials/scripting/c_sharp/index.html). `docs/engine-reference/godot/VERSION.md`. `prototypes/godot-android-test/README.md`. |
| **Post-Cutoff APIs Used** | None. The test scene uses `Node2D._Draw`, `InputEventScreenTouch`, `Label` and `Button`, all stable in 4.x. |
| **Verification Required** | (1) Retest on a low-end Android phone. (2) Check whether a later Godot release moves the Android template to net10.0 before upgrading the engine. (3) iOS: not tested (needs a Mac, also experimental). |

## ADR Dependencies

| Field | Value |
|---|---|
| **Depends On** | The principles of ADR-0001 (rules outside the engine) and ADR-0002 (integer-only deterministic arithmetic). Both are superseded as records of the archived v2 code, but they still guide the port. |
| **Enables** | The Godot port of the placement game (D-086 plan). The Android build. Asynchronous PvP, which needs determinism across machines. |
| **Blocks** | Nothing currently in progress. |
| **Ordering Note** | Decide this before the first line of the port, because it fixes the solution layout and the target frameworks. |

## Context

### Problem Statement

The placement prototype fits phones well. The owner's direction is one game on two platforms: designed
with mobile in mind, released on Steam first, with mobile next. The pinned stack (Godot 4.6, C#, .NET
8+) was chosen for a PC-only game. Three questions were open:

1. Can Godot C# export to Android at all? The docs call it experimental.
2. Does pure C# game logic give identical results on ARM Android and x64 desktop?
3. Which .NET version should be the baseline, now that .NET 8 is out of support?

### Evidence (test of 2026-12-20, D-101)

- **The export works.** Settings: Godot 4.6.3 mono, prebuilt Android template (no Gradle, no NDK),
  arm64-v8a, build-tools 35.0.1, OpenJDK 21. The APK passes `apksigner verify`, and `aapt2` reports
  targetSdk 36.
- **The Android template accepts only net9.0.** A net8.0 project stops the export with *"C# project
  targets 'net8.0' but the export template only supports 'net9.0'"*. A net10.0 rules library cannot be
  referenced from the net9.0 Android game assembly, so the build fails. A library that builds for both
  `net10.0;net9.0` works.
- **The desktop runs on .NET 10.** The game assembly and the rules library on net10.0 run in Godot 4.6.3
  with the same results.
- **Determinism holds across devices.**

  | Run | Runtime | Battle hash | Search hash |
  |---|---|---|---|
  | x64 Linux | .NET 10.0.16 | `2599019F62EB100E` | `5C2AF412E471DAC5` |
  | Redmi Note 13 Pro (arm64) | .NET 9.0.23, Mono runtime | `2599019F62EB100E` | `5C2AF412E471DAC5` |

- **Performance:** 1,800 battles took ~110 ms on the phone and ~90 ms on the desktop. The AI budget is
  1.5 s per turn.
- **Pitfalls found:**
  1. Without a `.sln` file the export "succeeds" but leaves the C# code out of the APK; only an error in
     the log says so.
  2. `dotnet publish` emits ~60 MB of static `.a` archives that Godot copies into the APK. Dropping them
     after publish takes the release APK from 101.5 MB to 41.8 MB.

### .NET support status

The ".NET 8+" pin dates from 2026-08. Microsoft's lifecycle reportedly ends support for both .NET 8 (LTS)
and .NET 9 (STS, extended to 24 months) on 2026-11-10. Confirm on Microsoft's lifecycle page. .NET 10 is
the current LTS.

## Decision

1. **Platforms:** PC (Steam/Epic) first, Android second, from one Godot 4.6 C# project. iOS stays open:
   untested, and it needs a Mac.
2. **.NET baseline: .NET 10 (LTS).** All projects target `net10.0`:
   - the game assembly on desktop;
   - the rules library;
   - tests (xUnit, run headless with `dotnet test`);
   - tools.

   Build with the .NET 10 SDK.
3. **Android exception:** the game assembly switches to `net9.0` for Android only, because the Godot 4.6
   template requires it:
   ```xml
   <TargetFramework>net10.0</TargetFramework>
   <TargetFramework Condition=" '$(GodotTargetPlatform)' == 'android' ">net9.0</TargetFramework>
   ```
4. **The rules library builds for both** (`<TargetFrameworks>net10.0;net9.0</TargetFrameworks>`) and must
   stay free of any Godot reference. It must not use APIs that are new in .NET 10. The net9.0 build
   enforces this at compile time.
5. **Determinism rules carry over from ADR-0002:** integer-only rules, no floating point, no engine math,
   no unordered iteration. Every rules change keeps a hash check that can run on desktop and on a phone.
6. **Android build recipe** (from the test project):
   - prebuilt template, arm64-v8a only;
   - a `.sln` file in the repo;
   - an MSBuild target that deletes `$(PublishDir)**/*.a` after `Publish` on Android;
   - release keystore from the `GODOT_ANDROID_KEYSTORE_RELEASE_*` environment variables, never committed.
7. **Engine version stays pinned at 4.6.** Upgrade only after checking that the new Android template
   accepts net10.0, or still accepts net9.0, and re-running the hash test on a phone.

## Alternatives Considered

| Alternative | Why not |
|---|---|
| Stay on ".NET 8+" | Out of support, and the Android template rejects net8.0 anyway. |
| Everything on net9.0 | .NET 9 is short-term support and out of support. Pinning the whole project to it to suit one platform's template is backwards. Only the Android build pays that cost. |
| GDScript for the game, C# only for rules | Not possible: GDScript cannot call a plain C# library without a C# layer, and Godot does not mix .NET and non-.NET exports. |
| Godot 4.8 now (requires .NET 10) | Beyond the pinned and verified version. Whether its Android template accepts net10.0 is unverified. Revisit with the upgrade check in decision 7. |
| Unity / native Android | Discards the Godot pin and the existing tooling for no proven gain. The test showed Godot C# meets the needs. |
| Keep the HTML/JS build for mobile | Viable fallback (the prototype runs in a phone browser), but it splits the codebase. |

## Consequences

**Positive**
- One codebase and one rules library for PC and Android. Hashes are proven identical across devices,
  which unblocks asynchronous PvP.
- The project is on a supported LTS runtime on desktop.
- The AI has a large performance margin on mid-range phones.

**Negative**
- The Android build runs on net9.0, which is out of support (no security patches) until Godot moves its
  template.
- The rules library is built twice. That is cheap, but it limits it to APIs available in .NET 9.
- The APK is ~42 MB before any art: the engine plus the Mono runtime.
- "Experimental" status: Godot may change the Android C# pipeline between versions.

**Documents updated by this ADR**
- `CLAUDE.md`, `.claude/docs/technical-preferences.md` and `docs/engine-reference/godot/VERSION.md`
  (.NET 10, platforms).
- The C# specialist's `.csproj` example and the `/setup-engine` template.
- ADR-0001…0007 and `architecture.md` are superseded records of the archived v2 code. They keep their
  original ".NET 8+" text, and this ADR overrides it.

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| A low-end phone is too slow | Low–Medium | ~10× margin on a mid-range phone. Retest on a budget phone during the 10–20 player playtest. |
| A Godot update breaks the Android C# export | Medium | Engine pinned. The test project is the regression check before any upgrade. |
| A rules change brings in non-determinism (floats, dictionary order) | Medium | The ADR-0002 rules, plus a hash test on desktop in CI and on a phone before releases. |
| Security issue in the unsupported .NET 9 runtime on Android | Low (offline, single-player-first game) | Move to a Godot version with a net10.0 Android template once one is verified. |
| Store requirements (target API level) move faster than Godot | Low | targetSdk is already 36. Recheck at each store submission. |

## Performance Implications

AI search budget: 1.5 s per turn (hard ceiling 3 s). The test search took ~110 ms on a Redmi Note 13 Pro.
The real AI (hard level: forecast after the opponent's reply) costs more per decision. It must be
measured on a phone once ported, with a target of ≤ 1.0 s on a budget device.

## Migration Plan

1. Create the port's solution with `Augury.Sim` targeting `net10.0;net9.0`, `Augury.Sim.Tests` on
   net10.0, and the Godot game project with the Android condition. Copy the recipe from
   `prototypes/godot-android-test/`.
2. Port the placement rules from `prototypes/placement-skirmish/index.html` into `Augury.Sim`. Check them
   against the JS build with seeded match hashes.
3. Add an Android export preset and a phone smoke test (the hash line in logcat) to the release checklist.

## Validation Criteria

- `dotnet test` passes on net10.0 with no Godot runtime.
- The Android release export succeeds, `apksigner verify` passes, and the APK contains no `.a` files.
- The same seeded matches give the same hashes on desktop and on at least two Android phones (one mid-range,
  one budget).
- The AI turn is ≤ 1.5 s on the budget phone.

## GDD Requirements Addressed

- Technical preferences: "Determinism: identical inputs must produce byte-identical outputs"; AI decision
  budget 1.5 s.
- Business direction (2026-12-20): one game on PC and mobile, Steam first.

## Related

- D-101 (Android export test), D-100 (landscape phone layout), D-086 (port plan)
- `prototypes/godot-android-test/README.md`
- ADR-0001, ADR-0002 (principles carried over)
