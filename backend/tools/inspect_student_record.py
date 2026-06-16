import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from shared.core.database import users, profiles

email = '23bq1a4201@vvit.net'
user = users.find_one({'email': email, 'role': 'student'})
profile = profiles.find_one({'email': email})

def clean(doc):
    if not doc:
        return None
    out = {}
    for k, v in doc.items():
        if k == '_id':
            out[k] = str(v)
        else:
            out[k] = v
    return out

print('USER=')
print(json.dumps(clean(user), default=str, indent=2))
print('\nPROFILE=')
print(json.dumps(clean(profile), default=str, indent=2))
