Contributing to IANI Core
=========================

Anyone can contribute by writing, reviewing or testing. No permission or membership is needed, and nobody's pull request skips review.

Where to start
--------------

- Read the [whitepaper](WHITEPAPER.md), then the [design](docs/design.md) for the technical detail and the [roadmap](docs/roadmap.md) for what comes next.
- Build it and run the demo with the [build guide](docs/build.md).
- For a large change, open an issue first, so nobody builds something that won't be merged.

Changing the design
-------------------

The whitepaper is the source of truth. To change how the network works:

1. Edit [docs/design.md](docs/design.md), and [WHITEPAPER.md](WHITEPAPER.md) if it changes something the whitepaper says.
2. Add a row with the reason to [docs/decisions.md](docs/decisions.md), or answer one of its open questions.
3. Change the code and tests to match, in the same pull request if the code already exists.

Once a public network exists, changes to consensus rules go through an IANI Improvement Proposal, described in section 14 of the [design](docs/design.md).

Pull requests
-------------

- Branch from `main` and keep each pull request to one subject.
- Say what changes for the person using it, why, and how you tested it.
- Add tests. A bug fix needs a test that fails without the fix.
- Run the checks listed in the [build guide](docs/build.md#checks).
- Don't mix reformatting or moved code with a change in behaviour.
- Say so clearly at the top if the change affects consensus, money or keys. These need the most careful review.

Changing the coin schedule or difficulty means changing both `crates/rules` and `tools/reference.py`, then regenerating `vectors/`. Write the second from the design document, not by copying the first.

Never commit private keys, seed phrases, passwords or anyone's personal information.

Review
------

Reviewers check that the change is wanted, matches the whitepaper, is correct and is tested. Say what you did, for example "read the code and ran the demo on Windows".

Copyright
---------

Contributions are released under the [MIT license](LICENSE). Mark any work that isn't yours with its source and license.
