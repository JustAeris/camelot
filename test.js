// Run: node test.js — extracts the core <script> from index.html and checks the rules.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const code = /<script id="core">([\s\S]*?)<\/script>/.exec(html)[1];
const ctx = { module: { exports: {} }, TextDecoder };
vm.runInNewContext(code, ctx);
const { relId, normKey, parsePlaylist, decodeBytes, trackId, migrate, bpmGap, gapLabel } = ctx.module.exports;

const eq = (a, b) => assert.strictEqual(a, b);
eq(relId('8A', '11B'), 'ton');
eq(relId('9B', '6A'), 'ton');
eq(relId('11A', '3B'), 'dom');
eq(relId('9A', '11A'), 'p2');
eq(relId('8A', '9B'), 'diag');
eq(relId('8A', '5B'), null);
eq(relId('8A', '8A'), 'same'); eq(relId('8A', '8B'), 'rel'); eq(relId('12A', '1A'), 'p1');
eq(relId('1A', '12A'), 'm1'); eq(relId('8A', '3A'), 'lift'); eq(relId('', '8A'), null);

for (const [k, v] of Object.entries({ Am: '8A', 'F#m': '11A', Bb: '6B', C: '8B', Abm: '1A', 'C#m': '12A', Ebm: '2A', E: '12B', '08a': '8A', '1m': '8A', '1d': '8B', Gmaj: '9B', xyz: '' }))
  eq(normKey(k), v);

const m3u = parsePlaylist('#EXTM3U\n#EXTINF:354,Artiste - Titre\n/music/8A - Artiste - Titre.mp3\n#EXTINF:200,4B - Foo - Bar\nbar.mp3\n');
eq(m3u[0].key, '8A'); eq(m3u[0].dur, 354); eq(m3u[1].key, '4B'); eq(m3u[1].title, 'Foo - Bar');

const rb = '#\tTrack Title\tArtist\tBPM\tKey\tTime\n1\tStrings\tKerri\t124.00\tF#m\t6:30\n';
const bytes = Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(rb, 'utf16le')]);
const t = parsePlaylist(decodeBytes(bytes))[0];
eq(t.title, 'Kerri - Strings'); eq(t.key, '11A'); eq(t.bpm, 124); eq(t.dur, 390);

const free = parsePlaylist('1  Can You Feel It  8A  138  5:54\nSandstorm 9B 136');
eq(free[0].title, 'Can You Feel It'); eq(free[0].key, '8A'); eq(free[0].bpm, 138); eq(free[0].dur, 354);
eq(free[1].title, 'Sandstorm'); eq(free[1].key, '9B'); eq(free[1].bpm, 136);

// Stable ids: same track gives the same id whatever its position; duplicates get a suffix
const a = parsePlaylist('Track A  8A  128\nTrack B  9A  130');
const b = parsePlaylist('New one  1A  120\nTrack B  9A  130\nTrack A  8A  128');
eq(a[0].id, b[2].id); eq(a[1].id, b[1].id);
const dup = parsePlaylist('Same  8A\nSame  8A');
eq(dup[1].id, dup[0].id + '-2');
eq(trackId({ title: 'Été', info: '' }), trackId({ title: 'ete', info: '' }));
const m = parsePlaylist('#EXTINF:1,Old title\n/a/b.mp3\n')[0], m2 = parsePlaylist('#EXTINF:1,Renamed\n/a/b.mp3\n')[0];
eq(m.id, m2.id);   // m3u: identified by path

// Migration of position ids
const old = { playlists: [{ tracks: [{ id: 't1', title: 'X', info: '' }, { id: 't2', title: 'Y', info: '' }], sets: [{ items: ['t2', 't1'] }] }] };
migrate(old);
eq(old.playlists[0].sets[0].items[0], trackId({ title: 'Y' }));

// BPM gap
eq(bpmGap(128, 130).warn, false); eq(bpmGap(128, 140).warn, true); eq(bpmGap(128, 140).pct, 9.4);
eq(bpmGap(140, 70).factor, 2); eq(bpmGap(140, 70).warn, false); eq(gapLabel(bpmGap(140, 70)), 'half-time');
eq(bpmGap(70, 140).factor, 0.5); eq(bpmGap(0, 140), null);
eq(gapLabel(bpmGap(128, 140)), '+9,4 %');

console.log('All tests passed');
