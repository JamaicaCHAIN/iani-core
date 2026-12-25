# Tester kit

One zip that lets someone who doesn't use a terminal run an IANI test node and the LIGNUM page, on a Mac or on Windows. They read `READ ME FIRST.txt` and double-click `Start IANI`.

GitHub builds both zips and tries them for each change here: open the latest "Tester kit" run under Actions and download `IANI-for-Mac` or `IANI-for-Windows`.

- The Mac one is made for Intel Macs, and Macs with Apple chips run it through Rosetta.
- The Windows one is for 64-bit Windows 10 and 11. GitHub has no Windows 10 computers, so it is tried on Windows Server 2022.
- Neither is signed, so both systems warn the first time.

Before sending one, put the address of a node the tester can reach in `network.txt`. Anyone with the zip can read that address, so don't commit it.
