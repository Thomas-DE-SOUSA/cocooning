import { BlockList, isIPv4, isIPv6 } from 'node:net';

type Range = readonly [network: string, prefix: number];

// Decision 0061: an address the couple gives may not reach the VM, its local network, the tailnet or the docker
// compose network (its default pools are in 172.16.0.0/12 and 192.168.0.0/16), nor any non-public range.
const IPV4_RANGES: ReadonlyArray<Range> = [
    ['0.0.0.0', 8],
    ['10.0.0.0', 8],
    ['100.64.0.0', 10],
    ['127.0.0.0', 8],
    ['169.254.0.0', 16],
    ['172.16.0.0', 12],
    ['192.0.0.0', 24],
    ['192.0.2.0', 24],
    ['192.168.0.0', 16],
    ['198.18.0.0', 15],
    ['198.51.100.0', 24],
    ['203.0.113.0', 24],
    ['224.0.0.0', 4],
    ['240.0.0.0', 4],
];

// An IPv4-mapped address (::ffff:a.b.c.d) is checked by BlockList against the IPv4 ranges above, so it is not listed
// (listing ::ffff:0:0/96 would block every IPv4 address). IPv4-compatible, NAT64, 6to4 and Teredo addresses hide an
// IPv4 address too: refused whole rather than unwrapped. fc00::/7 holds the IPv6 addresses of Tailscale.
const IPV6_RANGES: ReadonlyArray<Range> = [
    ['::', 96],
    ['64:ff9b::', 96],
    ['64:ff9b:1::', 48],
    ['100::', 64],
    ['2001::', 32],
    ['2001:db8::', 32],
    ['2002::', 16],
    ['fc00::', 7],
    ['fe80::', 10],
    ['fec0::', 10],
    ['ff00::', 8],
];

const blockListOf = (): BlockList => {
    const blockList = new BlockList();
    IPV4_RANGES.forEach(([network, prefix]) =>
        blockList.addSubnet(network, prefix, 'ipv4'),
    );
    IPV6_RANGES.forEach(([network, prefix]) =>
        blockList.addSubnet(network, prefix, 'ipv6'),
    );
    return blockList;
};

const BLOCKED = blockListOf();

// True for an address the API must never fetch; anything that is not an IP address is refused too.
export const isBlockedAddress = (address: string): boolean => {
    if (isIPv4(address)) return BLOCKED.check(address, 'ipv4');
    if (isIPv6(address)) return BLOCKED.check(address, 'ipv6');
    return true;
};
