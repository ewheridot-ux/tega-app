# b444: which account is the owner's. The personal syncs (bank, Gmail, news, videos) must only ever touch that one,
# however many players there are. TEGA_OWNER (GitHub secret, the account id) wins; without it, the owner is the one account
# holding okr/seed (written once by seed-to-account.yml). Anything unclear stops the job: never guess.
import os, requests
def owner_id(url, headers):
    want = os.environ.get('TEGA_OWNER', '').strip()
    if want: return want
    r = requests.get(f'{url}/rest/v1/docs?select=user_id&path=eq.okr/seed', headers=headers, timeout=60); r.raise_for_status()
    ids = sorted({x['user_id'] for x in r.json()})
    if len(ids) != 1: raise SystemExit(f'stopped: {len(ids)} accounts could be the owner. Add the TEGA_OWNER secret.')
    return ids[0]
