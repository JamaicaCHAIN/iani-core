# Tester kit

One zip that lets someone who doesn't use a terminal run an IANI test node and the LIGNUM page, on a Mac or on Windows. They read `READ ME FIRST.txt` and double-click `Start IANI`.

GitHub builds both zips and tries them for each change here: open the latest "Tester kit" run under Actions and download `IANI-for-Mac` or `IANI-for-Windows`.

- The Mac one is made for Intel Macs, and Macs with Apple chips run it through Rosetta.
- The Windows one is for 64-bit Windows 10 and 11. GitHub has no Windows 10 computers, so it is tried on Windows Server 2022.
- Neither is signed, so both systems warn the first time.

Running the workflow by hand on `main` also puts both zips on the [tester-kit release](https://github.com/JamaicaCHAIN/jamaicachain-core/releases/tag/tester-kit), where nobody needs a GitHub account to download them.

The zips don't say which node to join. Send each tester a join code, which is the address of a node they can reach: `/ip4/ADDRESS/tcp/30333/ws/p2p/IDENTITY`. It shows that computer's internet address, so send it privately and don't commit it. For a zip you send privately, you can put it in `network.txt` instead.
