# Codex Android 内置插件

[正式版本](https://github.com/Sharl210/antigravity-android-plugins/releases/latest)由本仓库的 main 打包。自 Codex Android 26.51215.29 起，浏览器由[主应用](https://github.com/Sharl210/codex-android/blob/main/docs/maintenance.md)维护和发布。src/chrome-devtools-plugin 仅作历史存档，不再编入新插件包。GitHub 和 Android CLI 沿用上游包。以下为分叉时保留的项目介绍，旧市场清单不用于 Codex Android 更新。

<div align="center">

  <h1 align="center">Antigravity Android Native Plugins Marketplace</h1>

  <p><font color="#7d8590">Official live OTA repository of native <b>ARM64 / Bionic</b> plugins, MCP servers, and skills engineered by <a href="https://github.com/Yhoanes"><b>Yhoanes</b></a> for <a href="https://github.com/Yhoanes/antigravity-android"><b>Antigravity for Android</b></a> (<a href="https://yhoanes.github.io/antigravity-android/">Website</a>).</font></p>

  <p>
    <code>ARM64 v8.0-A+</code> &nbsp;&bull;&nbsp;
    <code>Blender 5.0 3D + GPU Video (Rust)</code> &nbsp;&bull;&nbsp;
    <code>PeakCut Live &amp; AI Clipper (Rust)</code> &nbsp;&bull;&nbsp;
    <code>AGY Device Hub / Rescue Bridge (Rust)</code> &nbsp;&bull;&nbsp;
    <code>AGY Office Studio DOCX/XLSX/PPTX/PDF (Rust)</code> &nbsp;&bull;&nbsp;
    <code>Remotion 4.0 Studio (Rust)</code> &nbsp;&bull;&nbsp;
    <code>Craft Anything + Ghidra 12.1.4</code> &nbsp;&bull;&nbsp;
    <code>CLI-Anything Studio &amp; Hub (Rust)</code> &nbsp;&bull;&nbsp;
    <code>ARTEX AppSec &amp; Blue-Team Suite (Rust)</code> &nbsp;&bull;&nbsp;
    <code>Unity 6 Studio + CLI (Rust)</code> &nbsp;&bull;&nbsp;
    <code>Game Studio 2D/3D (Rust)</code> &nbsp;&bull;&nbsp;
    <code>GitHub MCP 91 Tools</code> &nbsp;&bull;&nbsp;
    <code>Headless Chromium MCP</code> &nbsp;&bull;&nbsp;
    <code>Shizuku Ready</code>
  </p>


  <!-- arm64-suite-badges -->
  <p align="center">
    <a href="https://yhoanes.github.io/#ecosystem"><img src="https://img.shields.io/badge/Website-yhoanes.github.io-5e9eff?style=flat-square&amp;labelColor=0d1117" alt="Official Website" /></a>
    <a href="https://discord.gg/BuMGkGCtBv"><img src="https://img.shields.io/badge/Discord-ARM64%20%26%20AI%20Lab-5865F2?style=flat-square&amp;logo=discord&amp;logoColor=white&amp;labelColor=0d1117" alt="Discord Community" /></a>
    <a href="https://yhoanes.github.io/#support"><img src="https://img.shields.io/badge/Sponsor-USDT%20%C2%B7%20Binance-4c8dff?style=flat-square&amp;logo=tether&amp;logoColor=white&amp;labelColor=0d1117" alt="Sponsor Project" /></a>
  </p>

  <br/>

  <img alt="Built for Android Native Marketplace Shelf" src="assets/built_for_android_marketplace.jpg" width="75%" style="border-radius: 14px; border: 1px solid rgba(128, 128, 128, 0.2); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);" />
  <p align="center"><font size="2" color="#7d8590">Live <b>Built for Android</b> shelf inside Antigravity for Android (Customizations &rarr; Marketplace)</font></p>

</div>

---

## Overview

**Antigravity for Android** (`v2.31.1+`) merges this live catalog (`catalog.json`) directly into **Customizations &rarr; Marketplace**, placing the **`Built for Android`** 2-column shelf right above **Google Workspace** while automatically redirecting incompatible desktop x86/Electron plugins to clean, Bionic-ready ARM64 builds.

* **Live OTA Updates (Zero APK Rebuilds):** Every plugin update or newly published Android plugin in this repository appears automatically in the in-app Marketplace.
* **Auto-Enabled on Install:** Tapping **`+`** extracts the archive, normalizes Android `$HOME` / `$PREFIX` paths, configures executable permissions, and enables the plugin (`enabled: true`) immediately.

Live catalog endpoint:
```text
https://raw.githubusercontent.com/Yhoanes/antigravity-android-plugins/main/catalog.json
```

---

## `Built for Android` Catalog

| # | Plugin | Catalog ID | Version | Capabilities |
| :-: | :--- | :--- | :---: | :--- |
| **1** | **AGY Video Studio 3D (Rust)** | `antigravity-plugins-official/plugin/agy-video-studio` | `3.0.2` | **18 native ARM64 Rust MCP tools + Bare-Metal Blender 5.0.0 Headless (`Cycles` + `OpenImageDenoise`) + Universal `blender-3d-director` Skill:** Build, rig, light, visually self-correct & render **any custom 3D world** from scratch (`bpy` architecture, products, vehicles, creatures, oceans + `.glb` export via `ld-musl` without root/X11), **Rust 48kHz stereo music & SFX DSP**, 16:9 YouTube & 9:16 TikTok/Reels via GPU `h264_mediacodec`, rootless CapCut bridge & Shizuku. |
| **2** | **Craft Anything + Ghidra** | `antigravity-plugins-official/plugin/craft-anything` | `0.5.0` | **335 native ARM64 Rust MCP tools** (`craft-anything-cli` + `craft-plus-mcp` LSE) for static triage of `ELF`, `PE`, `Mach-O`, `APK/DEX`, `.NET & NativeAOT`, `WASM`, `CUDA/PTX`, `ESP32/UF2/DTB`, `Godot .pck`, `Unity IL2CPP`, `Wii/GC .dol -> ELF` & stateful **RL `.har` mock environments** + on-demand native ARM64 **Ghidra 12.1.4** (`decompile`, `sleigh` & `ghidra_headless_run`). |
| **3** | **Game Studio 2D/3D** | `antigravity-plugins-official/plugin/game-studio` | `2.0.0` | **16 native ARM64 Rust MCP tools + `GDExtension` (`C/C++` & `Rust`) + Zero-Cloud Local `.apk` Compiler:** **Godot 4.7 Vulkan (120–144 FPS)** 2D/3D touch projects, native `arm64-v8a` `.so` compilation in `<1s`, local signed `.apk` build/deploy (`apksigner` v2/v3 + HTTP-Range template saving `>1 GB`), `.gdshader` + `MultiMesh` GPU Instancing (`5,000+` units), Sprite Atlas (`PNG/WebP/TGA/DDS`), 3D `.glb` LODs, `0 ms` WAV DSP & `144 Hz` live `logcat -s godot` debugger via `rish`. |
| **4** | **GitHub (Local ARM64 MCP)** | `antigravity-plugins-official/plugin/github` | `2.1.1-android` | **91 native ARM64 GitHub MCP tools** (`github-mcp-server` `v2.1.0` without Docker: repos, PRs, code reviews, issues, Actions CI/CD logs, Dependabot & security) + 1-command Bionic `git`/`gh` OAuth bridge (`github-mcp-setup`). |
| **5** | **Chrome DevTools (Android)** | `antigravity-plugins-official/plugin/chrome-devtools-plugin` | `2.0.0-android` | Headless ARM64 Chromium (`--no-sandbox`) MCP launcher, built-in interactive **Live Browser** MCP App panel (shared `127.0.0.1:9222` CDP session with touch/keyboard takeover), and all 6 official Chrome DevTools web debugging, LCP & accessibility skills. |
| **6** | **Android CLI (On-Device)** | `antigravity-plugins-official/plugin/android-cli-plugin` | `1.0.16625373-android` | Bundles the on-device `android` CLI bridge (`status`, `devices`, `layout`, `screen capture`, `install`, `shell` via Shizuku `rish`) + official Android & Jetpack Compose skills. |
| **7** | **Science (Android Clean)** | `antigravity-plugins-official/plugin/science` | `1.3.2-android` | All 28 official Science skills (AlphaFold, ChEMBL, PubMed, RDKit, genomics & structure analysis) pre-cleaned for Android ARM64 without desktop Electron sidecars. |
| **8** | **AGY ADB Bridge** | `antigravity-plugins-official/plugin/agy-adb-bridge` | `1.0.1` | **7 MCP tools + CLI Rust ARM64:** Puente nativo `uid=2000(shell)` sin Shizuku externo mediante `android-tools` (`adb`), llave RSA persistente, modo local `127.0.0.1:5555` inmune a apagar Wi-Fi, mDNS UDP 0% batería y wrapper auto-reparable `$PREFIX/bin/rish` con watchdog de 2s para MIUI/HyperOS. |
| **9** | **Unity Studio Android** | `antigravity-plugins-official/plugin/unity-android` | `1.0.0` | **13 native ARM64 Rust MCP tools + Ported Official `unity-cli v1.0.0`:** Proyectos **Unity 6.3 LTS (`6000.3.28f1` Personal)** 2D/3D a 120–144 FPS (`arm64-v8a` IL2CPP), serializador/auditor YAML de escenas `.unity`/`.prefab` y GUIDs `.meta`, shader `NeonLit` anti-stripping, `.unitypackage` offline, `$0` GitHub Actions `GameCI` / Cloud Build, auto-instalación APK y Live Debugger (`logcat -s Unity` + FPS/RAM) vía `rish`. |
| **10** | **Remotion Studio Android** | `antigravity-plugins-official/plugin/agy-remotion` | `1.0.1` | **10 native ARM64 Rust MCP tools + Ported Official Remotion `v4.0.544` Engine:** Compositor Rust `musl` ARM64 + FFmpeg 7.1 (`remotionshm`), renderizado programático React/TypeScript a **60 FPS** (`saas_launch`, `apple_keynote`, `viral_reels_9_16`, `code_walkthrough`, `data_charts`), proyectos `<50 KB` compatibles con `/sdcard` (`noexec`-safe), vista previa interactiva **Remotion Studio** en vivo (`127.0.0.1:3100`), `@remotion/captions`, aceleración GPU `h264_mediacodec` y Skills oficiales de Remotion. |
| **11** | **ARTEX Audit Core & Dual-Graph** | `antigravity-plugins-official/plugin/artex-audit` | `1.0.0` | **12 native ARM64 Rust MCP tools + SQLite 3.54 WAL (`0` Docker / `0` Postgres):** Authorized security auditing engine ported from `artex-global` — anchored **Dual Graph** (*Asset Graph* + *Exploration Graph*), Planner dependency todolist, cross-worker trace sharing, **`PreToolUse` Scope & Safety Guard (`artex-guard`)**, and embedded **Local Web Console (`127.0.0.1:8787`)** with ES/EN toggle, live Dual-Graph SVG & 1-click Markdown/CSV export. |
| **12** | **ARTEX API & Surface Recon** | `antigravity-plugins-official/plugin/artex-recon` | `1.0.0` | **6 native ARM64 Rust MCP tools + `api-recon` & `scopesentry` Skills:** Non-destructive recursive **Webpack/Vite JS chunk harvester**, SPA `route_map` & **RBAC permission-tree** reconstructor, native Rust source route scanner (**Next.js, Express, FastAPI, Flask, Go, Spring**), **OpenAPI shadow-API diff**, and passive HTTP/TLS header posture enrichment synced to `artex.db`. |
| **13** | **ARTEX Blue-Team Defense & Triage** | `antigravity-plugins-official/plugin/artex-defense` | `1.0.0` | **6 native ARM64 Rust MCP tools + Official `detections/` Suite:** Evaluates **9 Sigma rules** (5 atomic + 4 behavioral velocity/fan-out correlations) & **Suricata IDS SIDs (`1000001`–`1000003`)**, exports verified **MISP JSON / SIEM CSV IoCs**, maps **MITRE ATT&CK v16** coverage + API hardening checklists, and runs read-only **Host Forensic Triage** (with optional Shizuku `rish`). |
| **14** | **CLI-Anything Studio & Hub** | `antigravity-plugins-official/plugin/cli-anything` | `1.0.0` | **10 native ARM64 Rust MCP tools + Ported `HKUDS/CLI-Anything` & `cli-hub v0.4.1`:** Instant Rust search & `<3s` streaming tarball installer for **103+ agent-native CLIs** & **5 Capability Matrices** (with Android ARM64 `native_ready`/`remote_api`/`desktop_gui` classifier, `agy-fix-paths` & `SKILL.md` auto-sync), plus full **PEP 420 `cli_anything.<app>` Harness Scaffolder & `52/52` `HARNESS.md` Validator**. |
| **15** | **PeakCut Pro: Live & AI Clipper** | `antigravity-plugins-official/plugin/peakcut` | `1.0.0` | **12 native ARM64 Rust MCP tools + Enhanced `PeakCut` Live & VOD Engine:** **Hot Live Stream Clipping** (*YouTube Live, Twitch & Kick* while broadcasting via rolling buffer + loudness/chat/`"clipea"` triggers), **`auto_face` Active-Speaker 9:16 Tracking**, `gameplay` PiP & `split` layouts, native **Spanish (`es`) & 25-lang Bionic `sherpa-onnx` + Groq Whisper**, GPU `h264_mediacodec`, Web Studio (`127.0.0.1:8765`) & **Whop Content Rewards** prep. |
| **16** | **AGY Device Hub (Rescue Bridge)** | `antigravity-plugins-official/plugin/agy-device-hub` | `1.0.0` | **14 native ARM64 Rust MCP tools + `agy-hub` CLI:** Portable cross-device IT diagnostic & rescue hub for **Windows, macOS & Ubuntu/Linux PCs** (LAN, Tailscale & zero-Wi-Fi **USB Tethering** auto-discovery, 1-line Ed25519 onboarding, cross-OS health triage, Base64 UTF-16LE PowerShell & SCP), **other Android phones** (direct **USB-C OTG** via Antigravity APK `UsbManager` bridge `127.0.0.1:45159` or Wireless Debugging Wi-Fi/Hotspot), and **USB-Serial UART** consoles. |
| **17** | **AGY Office Studio (Rust ARM64)** | `antigravity-plugins-official/plugin/agy-office-studio` | `1.0.0` | **12 native ARM64 Rust MCP tools + `agy-office` CLI (`0` Python / `0` LibreOffice):** Complete offline Office Suite for Android — **Word (`.docx`)** with 6 built-in profiles (**APA 7 Carta/A4**, **IEEE**, **Vancouver**, **Docente**, **Corporativo**), pure-white `Formato 7` tables (`tblHeader` + `cantSplit`), embedded PNG/JPEG figures locked with `keepNext` + `Nota.`, full typographic auditor (`docx_audit`) & normalizer (`docx_normalize`); **Excel (`.xlsx`)** with live formulas (`=SUM`, `=AVERAGE`, `=IF`), currency/percent formats & frozen headers; **PowerPoint (`.pptx`)** deck builder + surgical institutional template editor (`pptx_edit_template`); and standalone **PDF 1.4** (`pdf_export`). |

---

## Optional On-Demand Toolchains

Each plugin connects its MCP server immediately upon installation (`<1s` zero-day readiness) and keeps heavy runtime dependencies optional so user storage stays lean until needed:

| Plugin | One-Time Setup Command (run inside Antigravity chat or terminal) | What It Unlocks |
| :--- | :--- | :--- |
| **AGY Video Studio 3D** | `agy-video-setup` *(+ `agy-blender-setup` o `blender_setup` para 3D; el servidor MCP en Rust arranca al instante)* | Instala `ffmpeg` (`h264_mediacodec` GPU), `Pillow`, `edge-tts` y configura **Blender `5.0.0` Headless** (`Cycles` + `OpenImageDenoise` vía `ld-musl` sin `proot`) en `$PREFIX/opt/blender-rootfs`. |
| **Craft Anything + Ghidra** | `craft-ghidra-setup` *(optional — 335 Rust tools work immediately with 0 downloads)* | Downloads & configures `openjdk-21` + **Ghidra 12.1.4 PUBLIC** (~450 MB) and injects native ARM64 `decompile` & `sleigh`. |
| **Game Studio 2D/3D** | `agy-game-studio setup` *(optional — all 16 Rust MCP tools work immediately)* | Patches headless **Godot 4.7** (`godot-bin`), dumps `gdextension_interface.h`, configures Android keystore/SDK, and extracts `android_debug.apk` (~120 MB via HTTP Range, saving >1.1 GB) for 100% offline local `.apk` builds. |
| **GitHub** | `github-mcp-setup` *(automatic if already logged into `gh`)* | Launches Android browser OAuth login (`https://github.com/login/device`), configures Bionic `git` (`GODEBUG=netdns=cgo`, `GIT_EXEC_PATH`, `.netrc`), and unlocks all 91 local GitHub MCP tools. |
| **Chrome DevTools** | `pkg update && pkg install nodejs chromium` | Enables live ARM64 Chromium DOM/network/performance automation via `chrome-devtools-mcp` plus the interactive **Live Browser** MCP App panel (`127.0.0.1:9222`). |
| **Android CLI** | Start the **Shizuku** app on Android | Enables live `android layout`, `android screen capture`, `android install`, and `rish` ADB shell operations on-device. |
| **AGY ADB Bridge** | `agy-adb setup && agy-adb pair <6-digitos>` (o **vía chat** con `adb_bridge_pair`) | Puente nativo `uid=2000(shell)` en `127.0.0.1:5555` con llave RSA persistente sin depender de Shizuku ni de Wi-Fi tras vincular una vez. |
| **Unity Studio Android** | `agy-unity setup && unity auth login` *(13 Rust MCP tools work immediately with 0 downloads)* | Downloads & patches official **`unity-cli v1.0.0` (`linux-arm64`)** + isolated `glibc` runtime + `ENOSYS` syscall shim, unlocking `unity docs`, `unity vcs`, `unity releases`, `unity projects`, and `unity pipeline cloud-build`. |
| **Remotion Studio Android** | `agy-remotion-setup` *(o vía chat con `remotion_setup`; el servidor MCP en Rust arranca al instante)* | Instala `chromium` + `ffmpeg` ARM64, configura el motor compartido **Remotion `v4.0.544`** en `$PREFIX/opt/remotion-engine` y enlaza `@remotion/compositor-linux-arm64-musl` con su micro-runtime `musl` (`~2 MB`). |
| **CLI-Anything Studio & Hub** | `cli-anything setup` *(o vía chat con `cli_anything_setup`; las 10 herramientas MCP en Rust arrancan al instante)* | Instala `click`, `requests`, `pytest`, `prompt_toolkit` y el gestor oficial **`cli-anything-hub v0.4.1`** con sus 5 Matrices de Capacidades, aplica `agy-fix-paths` y precarga los +103 CLIs en `~/.cli-hub`. |
| **PeakCut Pro: Live & AI Clipper** | `peakcut setup` *(o vía chat con `peakcut_setup`; las 12 herramientas MCP en Rust arrancan al instante)* | Instala `FastAPI`/`Uvicorn`/`SQLAlchemy`, enlaza **`sherpa-onnx v2.0.2` Android Bionic** (`$PREFIX/opt/sherpa-onnx`), levanta el Dashboard Web en `127.0.0.1:8765` y habilita descarga de modelos offline en **Español (`102 MB`)** o **Inglés (`103 MB`)**. |
| **AGY Device Hub (Rescue Bridge)** | `agy-hub-setup` *(o vía chat con `hub_setup`; las 14 herramientas MCP en Rust arrancan al instante)* | Instala `openssh` + `android-tools` vía `pkg`, genera la llave Ed25519 dedicada (`~/.ssh/agy_device_hub_ed25519`), instala los wrappers `$PREFIX/bin/{agy-hub,agy-hub-setup}` y se enlaza automáticamente con el puente USB OTG del APK (`127.0.0.1:45159`). |
| **AGY Office Studio (Rust ARM64)** | *0 descargas requeridas* *(las 12 herramientas MCP en Rust + `agy-office` CLI funcionan 100% offline al instante)* | Generación, edición, normalización y auditoría nativa de **Word (`.docx`), Excel (`.xlsx`), PowerPoint (`.pptx`) y PDF 1.4** en Android ARM64 sin Python ni LibreOffice. |

---

<div align="center">
  <p><font color="#7d8590">Part of <a href="https://github.com/Yhoanes/antigravity-android"><b>Antigravity for Android</b></a> &nbsp;&bull;&nbsp; Copyright &copy; 2026 <a href="https://github.com/Yhoanes">Yhoanes</a></font></p>
</div>
