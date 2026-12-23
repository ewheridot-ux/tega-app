# b368: glitch reports + the phone's error log reach Claude without ever being readable in this public repo.
# The phone saves them in its own private data (docs reports/…). A Claude session makes a fresh key pair, pushes only the
# PUBLIC half to the `reports` branch; the Reports workflow (it has the database key) locks every report to that key and
# commits the locked files there; only that session, holding the private half in /tmp, can open them. A new session = a new key.
#   python3 scripts/reports.py keygen         session: /tmp/tega-reports.key (private, never committed) + ci/reports/claude.pub
#   python3 scripts/reports.py pull           CI only (SUPA_SERVICE, SUPA_URL): locked copies → ci/reports/out/*.bin
#   python3 scripts/reports.py open           session: unlock into /tmp/reports/ (json + screenshot .jpg); prints a short index
import sys, os, json, base64, glob, re
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305
raw = lambda k: k.public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
INFO, PUB, OUT, KEY = b'tega-reports v1', 'ci/reports/claude.pub', 'ci/reports/out', '/tmp/tega-reports.key'
def seal(pk, data):
    ek = X25519PrivateKey.generate(); epk = raw(ek.public_key())
    k = HKDF(hashes.SHA256(), 32, salt=epk + pk, info=INFO).derive(ek.exchange(X25519PublicKey.from_public_bytes(pk)))
    n = os.urandom(12); return 'r1:' + base64.b64encode(epk + n + ChaCha20Poly1305(k).encrypt(n, data, None)).decode()
def unseal(sk, s):
    b = base64.b64decode(s.strip()[3:]); epk, n, ct = b[:32], b[32:44], b[44:]; pk = raw(sk.public_key())
    k = HKDF(hashes.SHA256(), 32, salt=epk + pk, info=INFO).derive(sk.exchange(X25519PublicKey.from_public_bytes(epk)))
    return ChaCha20Poly1305(k).decrypt(n, ct, None)
cmd = sys.argv[1] if len(sys.argv) > 1 else ''
if cmd == 'keygen':
    sk = X25519PrivateKey.generate(); open(KEY, 'w').write(base64.b64encode(sk.private_bytes(serialization.Encoding.Raw, serialization.PrivateFormat.Raw, serialization.NoEncryption())).decode())
    os.makedirs('ci/reports', exist_ok=True); open(PUB, 'w').write(base64.b64encode(raw(sk.public_key())).decode() + '\n'); print('new key; public half in', PUB)
elif cmd == 'pull':
    import requests; from owner import owner_id
    K = os.environ['SUPA_SERVICE']; U = os.environ['SUPA_URL'].rstrip('/'); H = {'apikey': K, 'Authorization': 'Bearer ' + K}
    pk = base64.b64decode(open(PUB).read().strip())
    rows = requests.get(f'{U}/rest/v1/docs?path=like.reports/*&user_id=eq.{owner_id(U, H)}&select=path,data,updated_at&order=updated_at.desc&limit=200', headers=H, timeout=60).json()
    os.makedirs(OUT, exist_ok=True)
    for f in glob.glob(OUT + '/*.bin'): os.remove(f)
    idx = []
    for r in rows:
        name = re.sub(r'[^a-z0-9-]', '_', r['path'].split('/', 1)[1].lower())[:60]
        open(f'{OUT}/{name}.bin', 'w').write(seal(pk, json.dumps(r).encode())); idx.append(f"{name} · {r['updated_at'][:16]}")
    open(OUT + '/index.txt', 'w').write('\n'.join(idx) + '\n'); print(len(rows), 'reports locked to the session key')
elif cmd == 'open':
    sk = X25519PrivateKey.from_private_bytes(base64.b64decode(open(KEY).read())); os.makedirs('/tmp/reports', exist_ok=True)
    for f in sorted(glob.glob(OUT + '/*.bin')):
        try: r = json.loads(unseal(sk, open(f).read()))
        except Exception: print('cannot open', os.path.basename(f), '(made for another session)'); continue
        d = r.get('data') or {}; n = os.path.basename(f)[:-4]; shot = d.pop('shot', None) if isinstance(d, dict) else None
        if shot and shot.startswith('data:image/jpeg;base64,'): open(f'/tmp/reports/{n}.jpg', 'wb').write(base64.b64decode(shot.split(',', 1)[1]))
        json.dump(r, open(f'/tmp/reports/{n}.json', 'w'), indent=1)
        if d.get('kind') == 'errors': print(n, '·', len(d.get('list') or []), 'errors ·', d.get('build'))
        else: print(n, '·', d.get('view'), '·', d.get('build'), '·', (d.get('note') or '')[:60], '· shot' if shot else '')
else:
    print('usage: reports.py keygen | pull | open')
