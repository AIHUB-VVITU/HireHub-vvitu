from shared.core.database import users
from shared.core.config import SECRET_KEY, ALGORITHM
from jose import jwt

def main():
    c = users.find_one({'email':'counselor@vvit.net','role':'counselor'})
    if not c:
        print('No counselor found')
        return
    payload = {'sub': str(c.get('_id')), 'email': c.get('email'), 'role': 'counselor'}
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    print('CID:'+str(c.get('_id')))
    print('TOKEN:'+token)

if __name__ == '__main__':
    main()
