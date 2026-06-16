import sys
import os
# Ensure backend package root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from shared.core.database import users, profiles
from shared.core.onboarding_contract import STUDENT_ONBOARDING_STATUS

status = STUDENT_ONBOARDING_STATUS['PENDING_PROFILE_VERIFICATION']
print('Looking for students with status:', status)
count = users.count_documents({'role':'student', 'onboardingStatus': status})
print('Count:', count)
for u in users.find({'role':'student', 'onboardingStatus': status}):
    print(u.get('email'), 'counselorId=', u.get('counselorId'), 'counselorEmail=', u.get('counselorEmail'))

print('\nStudents assigned to counselor (sample up to 20):')
for u in users.find({'role':'student', 'counselorEmail': {'$exists': True}}, {'email':1,'counselorEmail':1}).limit(20):
    print(u.get('email'), '->', u.get('counselorEmail'))
