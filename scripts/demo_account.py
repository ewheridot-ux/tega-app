# b444: the App Review demo account. Only ever touches the account named by DEMO_EMAIL, and refuses one that holds real history.
import os, sys, json, urllib.request as U, urllib.parse as P
url = json.load(open('config/public.json'))['supabaseUrl']; svc = os.environ['SUPA_SERVICE']; email = os.environ.get('DEMO_EMAIL', '').strip().lower(); pw = os.environ.get('DEMO_PASSWORD', '')
if '@' not in email or len(pw) < 10: sys.exit('Add the GitHub secrets DEMO_EMAIL and DEMO_PASSWORD (10+ characters) first.')
def call(m, p, body=None, extra={}):
    r = U.Request(url + p, method=m, headers={'apikey': svc, 'Authorization': 'Bearer ' + svc, 'Content-Type': 'application/json', **extra}, data=None if body is None else json.dumps(body).encode())
    with U.urlopen(r, timeout=60) as x: t = x.read().decode(); return json.loads(t) if t.strip() else None
uid = None
for page in range(1, 101):
    L = call('GET', f'/auth/v1/admin/users?page={page}&per_page=200').get('users') or []
    uid = next((u['id'] for u in L if (u.get('email') or '').lower() == email), None)
    if uid or len(L) < 200: break
state = json.load(open(sys.argv[1]))
if uid:
    if call('GET', f'/rest/v1/docs?user_id=eq.{uid}&path=eq.okr%2Fseed&select=path'): sys.exit('Stopped: that email is the owner’s own account.')
    marks = call('GET', f'/rest/v1/docs?user_id=eq.{uid}&path=eq.okr%2Fdemo&select=path')
    if call('GET', f'/rest/v1/docs?user_id=eq.{uid}&path=eq.okr%2Fstate&select=path') and not marks: sys.exit('Stopped: that account has a save this job did not make.')
    # start clean: the database would otherwise refuse a save with fewer days than the one it replaces
    call('DELETE', f'/auth/v1/admin/users/{uid}'); 
uid = call('POST', '/auth/v1/admin/users', {'email': email, 'password': pw, 'email_confirm': True})['id']
call('POST', '/rest/v1/docs?on_conflict=user_id,path', [{'user_id': uid, 'path': 'okr/state', 'data': state}, {'user_id': uid, 'path': 'okr/demo', 'data': {'demo': True}}], {'Prefer': 'resolution=merge-duplicates,return=minimal'})
print('demo account ready with', len(state['days']), 'days')
