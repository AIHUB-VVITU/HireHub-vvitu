"""
Alumni Dashboard Routes
Shows alumni post analytics and engagement metrics
"""
from fastapi import APIRouter, Depends
from shared.middleware.auth import require_alumni
from shared.core.database import alumni_posts
from datetime import datetime, timedelta
from bson import ObjectId

router = APIRouter()


@router.get("/dashboard")
async def get_alumni_dashboard(current_user: dict = Depends(require_alumni)):
    """
    Get Alumni Dashboard Data
    - Total posts created
    - Post views and engagement
    - Recent posts
    - Post performance by type
    """
    alumni_user_id = current_user.get("sub")
    alumni_match_values = [alumni_user_id]
    if alumni_user_id and ObjectId.is_valid(alumni_user_id):
        alumni_match_values.append(ObjectId(alumni_user_id))
    
    # Date ranges
    today = datetime.utcnow()
    thirty_days_ago = today - timedelta(days=30)
    seven_days_ago = today - timedelta(days=7)
    
    # Total posts by this alumni
    total_posts = alumni_posts.count_documents({"alumniId": {"$in": alumni_match_values}})
    
    # Posts this month
    posts_this_month = alumni_posts.count_documents({
        "alumniId": {"$in": alumni_match_values},
        "createdAt": {"$gte": thirty_days_ago}
    })
    
    # Total views and engagement
    pipeline = [
        {"$match": {"alumniId": {"$in": alumni_match_values}}},
        {"$group": {
            "_id": None,
            "totalViews": {"$sum": {"$ifNull": ["$views", 0]}},
            "totalLikes": {"$sum": {"$ifNull": ["$reactions.likes", 0]}},
            "totalShares": {"$sum": {"$ifNull": ["$shares", 0]}},
            "totalComments": {"$sum": {
                "$cond": [
                    {"$isArray": "$comments"},
                    {"$size": "$comments"},
                    {"$ifNull": ["$comments", 0]}
                ]
            }}
        }}
    ]
    
    engagement = list(alumni_posts.aggregate(pipeline))
    total_views = engagement[0]["totalViews"] if engagement else 0
    total_likes = engagement[0]["totalLikes"] if engagement else 0
    total_shares = engagement[0]["totalShares"] if engagement else 0
    total_comments = engagement[0]["totalComments"] if engagement else 0
    
    # Post performance by type
    post_types_pipeline = [
        {"$match": {"alumniId": {"$in": alumni_match_values}}},
        {"$group": {
            "_id": "$postType",
            "count": {"$sum": 1},
            "totalViews": {"$sum": {"$ifNull": ["$views", 0]}},
            "totalLikes": {"$sum": {"$ifNull": ["$reactions.likes", 0]}}
        }}
    ]
    
    post_type_stats = list(alumni_posts.aggregate(post_types_pipeline))
    
    # Recent posts (last 10)
    recent_posts = list(alumni_posts.find({
        "alumniId": {"$in": alumni_match_values}
    }).sort("createdAt", -1).limit(10))
    
    # Convert ObjectId and datetime to strings
    for post in recent_posts:
        post["_id"] = str(post["_id"])
        post["alumniId"] = str(post["alumniId"])
        if post.get("createdAt"):
            post["createdAt"] = post["createdAt"].isoformat()
        if post.get("updatedAt"):
            post["updatedAt"] = post["updatedAt"].isoformat()
    
   # Convert post type stats
    for stat in post_type_stats:
        stat["type"] = stat.pop("_id")
    
    return {
        "success": True,
        "stats": {
            "totalPosts": total_posts,
            "postsThisMonth": posts_this_month,
            "totalViews": total_views,
            "totalLikes": total_likes,
            "totalShares": total_shares,
            "totalComments": total_comments,
            "avgEngagementRate": round((total_likes + total_comments + total_shares) / total_views * 100, 1) if total_views > 0 else 0
        },
        "postTypeStats": post_type_stats,
        "recentPosts": recent_posts,
        "userInfo": {
            "isVerified": current_user.get("isVerified", False),
            "firstName": current_user.get("firstName", ""),
            "lastName": current_user.get("lastName", "")
        }
    }
