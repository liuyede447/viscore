## Background

The system taskbar does not group anything, and a desktop gets messy once the icons pile up. Most existing dock tools are built on Electron and keep a fairly large amount of memory resident. The goal was a native dock that is light on memory and that I can modify myself.

## What the system does

- A dock bar with hover magnification
- Desktop items sorted into 8 categories automatically
- A full-screen launcher
- Takes over the system taskbar, with volume and power actions

## My work

- **Hover magnification**: Gaussian falloff by the distance from the cursor to each icon centre, up to 1.75× magnification. When there are too many icons the whole bar shrinks automatically, down to about 45% at minimum, so the magnified bar never runs off the screen.
- **System integration**: calls the Win32 API directly, registers as an AppBar and hides the system taskbar, with no third-party libraries.
- **AI-assisted development**: 31 iterations within one day using Claude Code.

## Results

- Development complete; it compiles and runs correctly.

## Retrospective

- The project file and README are still missing, so for now nobody else can build it directly.
