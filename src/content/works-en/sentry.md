## Background

Using several accounts on one computer and switching by hand makes it easy to mix them up, and once a session has started with the wrong configuration it is hard to notice afterwards.

## What the system does

- A separate configuration snapshot per account, switched in one click
- 14 checks before launch; a failed key check blocks the launch
- A daemon re-runs the checks periodically while the client is running

## My work

- **Configuration isolation**: each account's configuration and credentials are stored as a separate snapshot and replaced as a whole on switching.
- **Pre-launch checks**: designed 14 checks (processes, ports, network configuration, DNS and others); a failed key check keeps the launcher on the check page.
- **Protocol implementation**: one check needs STUN. I wrote the packets and the parser by hand to RFC 5389 with the Python standard library (`socket` and `struct`), with no browser-automation dependency.
- **Desktop app**: wrote the launcher interface with PowerShell, WPF and C#.

## Results

- Time for the 14 checks went from about 25 s to about 14 s (measured on my own machine).
