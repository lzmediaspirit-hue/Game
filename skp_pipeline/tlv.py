"""Tag/length/value reader for SketchUp 2021+ model.dat streams.

Every record is: uint16 tag, uint32 length (little endian), then `length`
bytes of payload. Container payloads are themselves sequences of records.
"""
import struct

_HDR = struct.Struct('<HI')


class Node:
    __slots__ = ('buf', 'tag', 'start', 'length')

    def __init__(self, buf, tag, start, length):
        self.buf, self.tag, self.start, self.length = buf, tag, start, length

    @property
    def end(self):
        return self.start + self.length

    @property
    def data(self):
        return self.buf[self.start:self.end]

    def children(self):
        buf, p, e = self.buf, self.start, self.end
        while p < e:
            t, l = _HDR.unpack_from(buf, p)
            yield Node(buf, t, p + 6, l)
            p += 6 + l

    def iter(self, tag):
        return (c for c in self.children() if c.tag == tag)

    def get(self, *path):
        node = self
        for tag in path:
            for c in node.children():
                if c.tag == tag:
                    node = c
                    break
            else:
                return None
        return node

    # payload decoders
    def int(self):
        return int.from_bytes(self.buf[self.start:self.end], 'little') if self.length else 0

    def str(self):
        return self.data.decode('utf-8', 'replace')

    def doubles(self):
        return struct.unpack_from('<%dd' % (self.length // 8), self.buf, self.start)

    def __repr__(self):
        return 'Node(0x%x, %d bytes)' % (self.tag, self.length)


def root(buf):
    t, l = _HDR.unpack_from(buf, 0)
    return Node(buf, t, 6, l)
