# Godot 4.6 C# → Android export test (2026-12-20)

**Question (owner):** does Godot with C# export and build for Android well enough to commit the mobile
version to it?
**Answer:** yes. Godot 4.6.3 .NET exports a working, signed C# APK for arm64 Android with no Gradle
and no NDK, in about 20 s on this machine. There are two catches, both handled in this project. The test
APK was then installed on the owner's Android phone: it runs, and both hashes match desktop.

## What the test project is

- `Sim/` is a plain C# library (`Sim.csproj`, no Godot reference). It holds a tiny deterministic hex battle
  with integer math only, an FNV-1a hash of the result, and an "AI search" that plays 1,800 battles. It
  mirrors the planned architecture (ADR-0001: the rules live outside the engine).
- `Main.cs` / `Main.tscn` is a Godot `Node2D` that draws the board and reacts to touch. It shows the .NET
  runtime, OS, architecture and device model, the two hashes, and how long the search took. It also
  writes one `AUGURY_TEST …` line to the log (`adb logcat | grep AUGURY_TEST`).
- The project is landscape, uses the Mobile renderer and builds arm64 only.

## Toolchain used

| Part | Version |
|---|---|
| Godot | 4.6.3-stable mono (editor + export templates, SHA-512 checked) |
| .NET SDK | 10.0.405 (builds the net8.0 desktop and net9.0 Android targets) |
| JDK | OpenJDK 21 (Godot asks for 17; 21 worked for signing) |
| Android SDK | cmdline-tools, platform-tools, build-tools 35.0.1, platforms android-35 |
| Export mode | prebuilt template APK (no Gradle build), debug keystore |

## Findings

1. **The Android template accepts only `net9.0`.** With `net8.0` the export stops: *"C# project
   targets 'net8.0' but the export template only supports 'net9.0'. Consider using gradle builds
   instead."* Fix: `<TargetFramework Condition=" '$(GodotTargetPlatform)' == 'android' ">net9.0</TargetFramework>`.
   Since ADR-0008 the desktop targets net10.0 and the `Sim` library builds for `net10.0;net9.0` (a net10.0-only library breaks the Android export). This was re-verified: same hashes on .NET 10 desktop, and a signed 41.8 MB APK. The APK carries .NET
   9.0.23 (Mono runtime).
2. **A `.sln` file is required.** Without it the export "succeeds" but leaves the C# code out
   (*"res://Main.cs is a C# file but no solution file exists"*). The editor makes one when you create a
   C# script, but a hand-made project must add it.
3. **APK size.** The first APKs were 103 MB (debug) and 101.5 MB (release). About 60 MB of that is
   static `.a` archives from `dotnet publish` that the runtime never loads. A small MSBuild target in
   `AndroidTest.csproj` deletes them after publishing, which brings the APKs to 43.4 MB (debug) and
   41.8 MB (release). The rest is mostly the engine (`libgodot_android.so`, ~70 MB unpacked) plus the
   Mono runtime and base class libraries. A GDScript-only build was not measured here, so the exact .NET overhead is unknown.
   Trimming (`PublishTrimmed`) was not tried: it is risky with Godot's reflection and could not be
   verified without a device.
4. **The export says it is experimental.** Its log prints *"Exporting to Android when using C#/.NET is
   experimental"*, matching the docs.
5. The APKs pass `apksigner verify`. `aapt2` reports package `com.augury.androidtest`, targetSdk 36
   and native code arm64-v8a.

## Desktop reference values (Linux x64, Godot headless)

```
AUGURY_TEST battle=2599019F62EB100E search=5C2AF412E471DAC5 battles=1800 ms=88..98 runtime=".NET 10.0.16"
```

A phone must show the **same two hashes**. That proves the C# rules give bit-identical results on ARM
Android, which async PvP needs. The `ms` value tells us how fast the AI search runs there; the budget is
1.5 s per AI turn.

## Result on a real phone (2026-12-20)

The owner installed the release APK on his Android phone. It starts, and **both hashes match the desktop
values** (`2599019F62EB100E` / `5C2AF412E471DAC5`): the engine-free C# rules give bit-identical results on
ARM Android under Mono/.NET 9 and on x64 Linux under .NET 10. On the phone (Xiaomi Redmi Note 13 Pro, a mid-range
device) the search of 1,800 battles took **about 110 ms**, against ~90 ms on the desktop. That is well
inside the 1.5 s budget for an AI turn. Touch works: the tapped hex lights up and its coordinates show.

## How to reproduce

1. Get Godot 4.6.3 mono with its export templates, a .NET SDK (9 or 10), a JDK, and the Android SDK with
   build-tools 35.0.1 and android-35.
2. In the editor settings, set `export/android/android_sdk_path`, `java_sdk_path` and the debug keystore.
3. Add an Android preset in `export_presets.cfg`, which git ignores, with these options:
   `gradle_build/use_gradle_build=false`, `architectures/arm64-v8a=true`, all other architectures false,
   `package/unique_name="com.augury.androidtest"`.
4. Run `godot --headless --path . --export-release "Android" out.apk`.
   - For release builds, the keystore comes from `GODOT_ANDROID_KEYSTORE_RELEASE_PATH/_USER/_PASSWORD`.
