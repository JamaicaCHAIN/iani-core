/** Accepts an IANI address. Says why not, without repeating what was typed. */
export function cleanAddress(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { problem: 'Nothing was pasted.' };
  if (words.length > 1) {
    return {
      problem: 'That is not an address. If those were your secret words, never paste them '
        + 'anywhere but your wallet. Copy the address under Receive instead.',
    };
  }
  if (!/^5[1-9A-HJ-NP-Za-km-z]{46,47}$/.test(words[0])) {
    return { problem: 'That is not an address. Copy it again from Receive. It starts with 5.' };
  }
  return { address: words[0] };
}

/** The address of another computer, such as /ip4/100.1.2.3/tcp/30333/ws/p2p/12D3..., from
 * network.txt or from a message someone pasted. */
export function cleanPeer(text) {
  return text
    .split(/\s+/)
    .find((word) => /^\/(ip4|ip6|dns)\/[^/]+\/tcp\/\d+\/ws\/p2p\/12D3Koo\w+$/.test(word));
}
