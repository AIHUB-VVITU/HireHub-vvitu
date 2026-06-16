import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from shared.core.database import users
from shared.core.config import SECRET_KEY, ALGORITHM
from jose import jwt
import urllib.request

# generate token for assigned counselor
email = 'test.counsellor.vvit@gmail.com'
c = users.find_one({'email': email, 'role': 'counselor'})
if not c:
    print('Counselor not found')
    sys.exit(1)
payload = {'sub': str(c.get('_id')), 'email': c.get('email'), 'role': 'counselor'}
token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

url = 'http://127.0.0.1:8000/api/counselor/approvals/personal_data'
req = urllib.request.Request(url, headers={'Authorization': f'Bearer {token}'})
with urllib.request.urlopen(req) as resp:
    status = resp.getcode()
    body = resp.read().decode('utf-8')
    print('Status:', status)
    try:
        data = json.loads(body)
        print('Items:', len(data))
        # print small preview
        for item in data:
            print('-', item.get('email'), 'profile keys:', list(item.get('profile', {}).keys())[:10])
    except Exception:
        print('Response body (truncated):', body[:1000])
