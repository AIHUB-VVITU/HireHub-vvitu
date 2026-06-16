import sys, os, traceback
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from shared.core.database import users, profiles
from shared.core.config import SECRET_KEY, ALGORITHM
from jose import jwt
from modules.counselor.routes import approvals

# find the assigned counselor
c = users.find_one({'email':'test.counsellor.vvit@gmail.com','role':'counselor'})
if not c:
    print('Counselor not found')
    sys.exit(1)

current_user = {'sub': str(c.get('_id')), 'email': c.get('email'), 'role': 'counselor'}

try:
    # call the async function directly
    import asyncio
    res = asyncio.run(approvals.list_pending_personal_data_approvals(current_user))
    print('Result length:', len(res))
    for item in res:
        print(item)
except Exception:
    traceback.print_exc()
