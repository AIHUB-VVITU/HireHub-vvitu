#!/usr/bin/env python3
"""Test script to check Alumni database and logic"""
import sys
sys.path.insert(0, '.')

from shared.core.database import db
from datetime import datetime

print("=" * 60)
print("ALUMNI DATABASE CHECK")
print("=" * 60)

# Check alumni posts
alumni_posts = db["alumni_posts"]
post_count = alumni_posts.count_documents({})
print(f"\n1. ALUMNI POSTS: {post_count} total")
if post_count > 0:
    for post in alumni_posts.find().limit(5):
        post_type = post.get('postType', 'N/A')
        author = post.get('authorName', 'N/A')
        print(f"   - {post_type} by {author}")
        if post_type == 'career_advice':
            print(f"     Topic: {post.get('topic', 'N/A')}")
        elif post_type == 'success_story':
            print(f"     Company: {post.get('currentCompany', 'N/A')}")
        elif post_type == 'industry_insights':
            print(f"     Industry: {post.get('industry', 'N/A')}")
        elif post_type == 'q_and_a':
            print(f"     Question: {post.get('question', 'N/A')[:50]}...")
else:
    print("   ⚠️  NO ALUMNI POSTS FOUND - Run seed script!")

# Check alumni users
users = db["users"]
alumni_users = list(users.find({"role": "alumni"}))
print(f"\n2. ALUMNI USERS: {len(alumni_users)} total")
for user in alumni_users:
    email = user.get('email', 'N/A')
    name = f"{user.get('firstName', '')} {user.get('lastName', '')}".strip()
    print(f"   - {email} | Name: {name}")

if not alumni_users:
    print("   ⚠️  NO ALUMNI USERS - Run seed script!")

# Check post types distribution
if post_count > 0:
    print(f"\n3. POST TYPE DISTRIBUTION:")
    for post_type in ['career_advice', 'success_story', 'industry_insights', 'q_and_a']:
        count = alumni_posts.count_documents({"postType": post_type})
        print(f"   - {post_type}: {count}")

# Check recent posts
if post_count > 0:
    print(f"\n4. RECENT POSTS:")
    recent_posts = alumni_posts.find().sort("createdAt", -1).limit(3)
    for post in recent_posts:
        print(f"   - {post.get('postType', 'N/A')} by {post.get('authorName', 'N/A')} on {post.get('createdAt', 'N/A')}")

print("\n" + "=" * 60)
print("CHECK COMPLETE")
print("=" * 60)
