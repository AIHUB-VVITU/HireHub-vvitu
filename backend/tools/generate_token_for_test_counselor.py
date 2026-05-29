import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from shared.core.database import users
from shared.core.config import SECRET_KEY, ALGORITHM
from jose import jwt

def main():
    email = 'test.counsellor.vvit@gmail.com'
    c = users.find_one({'email': email, 'role': 'counselor'})
    if not c:
        print('Counselor not found for', email)
        return
    payload = {'sub': str(c.get('_id')), 'email': c.get('email'), 'role': 'counselor'}
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    print('CID:'+str(c.get('_id')))
    print('TOKEN:'+token)

if __name__ == '__main__':
    main()
