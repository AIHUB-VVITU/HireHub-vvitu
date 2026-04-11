"""
Alumni Posts Routes
CRUD operations for alumni posts (Alumni Talks)
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from shared.middleware.auth import require_alumni, get_current_user
from shared.core.database import alumni_posts, users
from datetime import datetime
from bson import ObjectId

router = APIRouter()


def _resolve_alumni_profile(current_user: dict) -> dict:
    """Load the stored alumni profile so posts can be rendered with identity data."""
    user_doc = None

    alumni_user_id = current_user.get("sub")
    if alumni_user_id:
        try:
            user_doc = users.find_one({"_id": ObjectId(alumni_user_id)})
        except Exception:
            user_doc = None

    if not user_doc and current_user.get("email"):
        user_doc = users.find_one({"email": current_user.get("email")})

    return user_doc or {}


def _author_identity(user_doc: dict, fallback_user: dict = None) -> dict:
    fallback_user = fallback_user or {}
    first_name = user_doc.get("firstName") or fallback_user.get("firstName", "")
    last_name = user_doc.get("lastName") or fallback_user.get("lastName", "")

    return {
        "authorName": f"{first_name} {last_name}".strip()
        or user_doc.get("name")
        or fallback_user.get("name")
        or fallback_user.get("email")
        or "Alumni",
        "authorCompany": user_doc.get("company") or user_doc.get("currentCompany") or fallback_user.get("currentCompany", ""),
        "authorPosition": user_doc.get("position") or user_doc.get("currentPosition") or fallback_user.get("currentPosition", ""),
        "authorPhoto": user_doc.get("profilePhoto") or user_doc.get("photoUrl") or user_doc.get("avatar"),
        "isVerified": user_doc.get("isVerified", fallback_user.get("isVerified", False)),
    }


def _stringify_post(post: dict) -> dict:
    post["_id"] = str(post["_id"])
    if post.get("authorId"):
        post["authorId"] = str(post["authorId"])
    if post.get("alumniId"):
        post["alumniId"] = str(post["alumniId"])
    if post.get("createdAt"):
        post["createdAt"] = post["createdAt"].isoformat()
    if post.get("updatedAt"):
        post["updatedAt"] = post["updatedAt"].isoformat()

    # Normalize nested comment timestamps for JSON serialization
    for comment in post.get("comments", []):
        if isinstance(comment, dict) and isinstance(comment.get("createdAt"), datetime):
            comment["createdAt"] = comment["createdAt"].isoformat()
        for reply in comment.get("replies", []) if isinstance(comment, dict) else []:
            if isinstance(reply, dict) and isinstance(reply.get("createdAt"), datetime):
                reply["createdAt"] = reply["createdAt"].isoformat()
    return post


def _normalize_post_engagement(post: dict) -> dict:
    """Keep legacy data compatible while enforcing a consistent engagement shape."""
    post["likedBy"] = post.get("likedBy", []) if isinstance(post.get("likedBy", []), list) else []
    post["likeUsers"] = post.get("likeUsers", []) if isinstance(post.get("likeUsers", []), list) else []
    post["likes"] = int(post.get("likes", 0) or 0)

    raw_comments = post.get("comments", [])
    if isinstance(raw_comments, list):
        post["comments"] = raw_comments
        post["commentsCount"] = int(post.get("commentsCount", len(raw_comments)) or len(raw_comments))
    else:
        # Legacy shape where comments may be stored as integer
        post["comments"] = []
        post["commentsCount"] = int(post.get("commentsCount", raw_comments or 0) or 0)

    post["views"] = int(post.get("views", 0) or 0)
    return post


def _enrich_posts_with_author_identity(posts: list) -> list:
    author_ids = []
    for post in posts:
        alumni_id = post.get("alumniId")
        if alumni_id and alumni_id not in author_ids:
            author_ids.append(alumni_id)

    profile_lookup = {}
    for alumni_id in author_ids:
        user_doc = None
        try:
            user_doc = users.find_one({"_id": ObjectId(alumni_id)})
        except Exception:
            user_doc = None

        if user_doc:
            profile_lookup[alumni_id] = user_doc

    for post in posts:
        user_doc = profile_lookup.get(post.get("alumniId"), {})
        identity = _author_identity(user_doc, post)
        post.update(identity)

    return posts


class AlumniPostSchema(BaseModel):
    postType: str  # "career_advice", "success_story", "industry_insights", "q_and_a"
    # career_advice fields
    topic: Optional[str] = None
    advice: Optional[str] = None
    # success_story fields
    currentCompany: Optional[str] = None
    currentPosition: Optional[str] = None
    salary: Optional[str] = None
    story: Optional[str] = None
    keyLearnings: Optional[List[str]] = []
    # industry_insights fields
    industry: Optional[str] = None
    trends: Optional[List[str]] = []
    skills: Optional[List[str]] = []
    insights: Optional[str] = None
    futureOutlook: Optional[str] = None
    # q_and_a fields
    question: Optional[str] = None
    answer: Optional[str] = None
    # common fields
    tags: List[str] = []
    content: Optional[str] = None
    mentions: Optional[List[str]] = []
    mediaLinks: Optional[List[str]] = []
    referenceLink: Optional[str] = None


class PostUpdateSchema(BaseModel):
    topic: Optional[str] = None
    advice: Optional[str] = None
    currentCompany: Optional[str] = None
    currentPosition: Optional[str] = None
    salary: Optional[str] = None
    story: Optional[str] = None
    keyLearnings: Optional[List[str]] = None
    industry: Optional[str] = None
    trends: Optional[List[str]] = None
    skills: Optional[List[str]] = None
    insights: Optional[str] = None
    futureOutlook: Optional[str] = None
    question: Optional[str] = None
    answer: Optional[str] = None
    tags: Optional[List[str]] = None
    content: Optional[str] = None
    mentions: Optional[List[str]] = None
    mediaLinks: Optional[List[str]] = None
    referenceLink: Optional[str] = None


class ReactionSchema(BaseModel):
    type: str  # "like", "helpful"


class CommentSchema(BaseModel):
    comment: str


class ShareSchema(BaseModel):
    channel: Optional[str] = "general"


class ReplySchema(BaseModel):
    reply: str


@router.post("/posts")
async def create_post(data: AlumniPostSchema, current_user: dict = Depends(require_alumni)):
    """
    Create a new alumni post
    Post types: career_advice, success_story, industry_insights, q_and_a
    """
    # Validate post type
    valid_types = ["career_advice", "success_story", "industry_insights", "q_and_a"]
    if data.postType not in valid_types:
        raise HTTPException(400, f"Invalid post type. Must be one of: {', '.join(valid_types)}")
    
    # Validate required fields based on post type
    if data.postType == "career_advice" and (not data.topic or not data.advice):
        raise HTTPException(400, "Topic and advice are required for career advice posts")
    if data.postType == "success_story" and (not data.story or not data.currentCompany):
        raise HTTPException(400, "Story and current company are required for success story posts")
    if data.postType == "industry_insights" and (not data.industry or not data.insights):
        raise HTTPException(400, "Industry and insights are required for industry insights posts")
    if data.postType == "q_and_a" and (not data.question or not data.answer):
        raise HTTPException(400, "Question and answer are required for Q&A posts")
    
    alumni_user_id = current_user.get("sub")
    user_profile = _resolve_alumni_profile(current_user)
    author_identity = _author_identity(user_profile, current_user)
    
    # Base post structure
    post = {
        "alumniId": alumni_user_id,
        "authorName": author_identity["authorName"],
        "authorCompany": author_identity["authorCompany"],
        "authorPosition": author_identity["authorPosition"],
        "authorPhoto": author_identity["authorPhoto"],
        "isVerified": author_identity["isVerified"],
        "postType": data.postType,
        "tags": data.tags,
        "content": data.content,
        "mentions": data.mentions or [],
        "mediaLinks": data.mediaLinks or [],
        "referenceLink": data.referenceLink,
        "likedBy": [],
        "likeUsers": [],
        "likes": 0,
        "comments": [],
        "commentsCount": 0,
        "views": 0,
        "viewedBy": [],
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow(),
        "visibility": "public"
    }
    
    # Add type-specific fields
    if data.postType == "career_advice":
        post.update({
            "topic": data.topic,
            "advice": data.advice
        })
    elif data.postType == "success_story":
        post.update({
            "currentCompany": data.currentCompany,
            "currentPosition": data.currentPosition,
            "salary": data.salary,
            "story": data.story,
            "keyLearnings": data.keyLearnings or []
        })
    elif data.postType == "industry_insights":
        post.update({
            "industry": data.industry,
            "trends": data.trends or [],
            "skills": data.skills or [],
            "insights": data.insights,
            "futureOutlook": data.futureOutlook
        })
    elif data.postType == "q_and_a":
        post.update({
            "question": data.question,
            "answer": data.answer
        })
    
    result = alumni_posts.insert_one(post)
    
    return {
        "success": True,
        "message": "Post created successfully",
        "postId": str(result.inserted_id)
    }


@router.get("/posts")
async def get_all_posts(
    postType: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sortBy: Optional[str] = Query("latest"),
    limit: int = Query(50, le=100)
):
    """
    Get all alumni posts (accessible to all users)
    Can filter by post type and search
    """
    query = {}
    
    # Filter by post type
    if postType:
        query["postType"] = postType
    
    # Search across multiple fields depending on post type
    if search:
        search_regex = {"$regex": search, "$options": "i"}
        query["$or"] = [
            {"topic": search_regex},  # career_advice
            {"advice": search_regex},  # career_advice
            {"story": search_regex},  # success_story
            {"insights": search_regex},  # industry_insights
            {"question": search_regex},  # q_and_a
            {"answer": search_regex},  # q_and_a
            {"content": search_regex},
            {"authorName": search_regex},
            {"currentCompany": search_regex},
            {"authorCompany": search_regex},
            {"industry": search_regex}
        ]

    if sortBy == "trending":
        sort_key = [("likes", -1), ("views", -1), ("createdAt", -1)]
    elif sortBy == "most_commented":
        sort_key = [("commentsCount", -1), ("createdAt", -1)]
    elif sortBy == "most_viewed":
        sort_key = [("views", -1), ("createdAt", -1)]
    else:
        sort_key = [("createdAt", -1)]

    posts = list(alumni_posts.find(query).sort(sort_key).limit(limit))
    
    posts = _enrich_posts_with_author_identity(posts)

    # Convert ObjectId and datetime to strings
    for post in posts:
        _normalize_post_engagement(post)
        _stringify_post(post)
    
    return {
        "success": True,
        "posts": posts,
        "count": len(posts)
    }


@router.get("/posts/my-posts")
async def get_my_posts(current_user: dict = Depends(require_alumni)):
    """
    Get posts created by the current alumni user
    """
    alumni_user_id = current_user.get("sub")
    
    posts = list(alumni_posts.find({"alumniId": alumni_user_id}).sort("createdAt", -1))
    
    posts = _enrich_posts_with_author_identity(posts)

    # Convert ObjectId and datetime to strings
    for post in posts:
        _normalize_post_engagement(post)
        _stringify_post(post)
    
    return {
        "success": True,
        "posts": posts,
        "count": len(posts)
    }


@router.get("/posts/{post_id}")
async def get_post(post_id: str):
    """
    Get a single post by ID
    Increments view count
    """
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")
    
    if not post:
        raise HTTPException(404, "Post not found")
    
    # Increment view count
    alumni_posts.update_one(
        {"_id": ObjectId(post_id)},
        {"$inc": {"views": 1}}
    )
    
    post = _enrich_posts_with_author_identity([post])[0]
    _normalize_post_engagement(post)

    # Convert ObjectId and datetime to strings
    _stringify_post(post)
    
    return {
        "success": True,
        "post": post
    }


@router.put("/posts/{post_id}")
async def update_post(post_id: str, data: PostUpdateSchema, current_user: dict = Depends(require_alumni)):
    """
    Update an existing post (only by the author)
    """
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")
    
    if not post:
        raise HTTPException(404, "Post not found")
    
    # Check if current user is the author
    if post["alumniId"] != current_user.get("sub"):
        raise HTTPException(403, "You can only edit your own posts")
    
    # Build update data (only include fields that are provided)
    update_data = {}
    
    # career_advice fields
    if data.topic is not None:
        update_data["topic"] = data.topic
    if data.advice is not None:
        update_data["advice"] = data.advice
    
    # success_story fields
    if data.currentCompany is not None:
        update_data["currentCompany"] = data.currentCompany
    if data.currentPosition is not None:
        update_data["currentPosition"] = data.currentPosition
    if data.salary is not None:
        update_data["salary"] = data.salary
    if data.story is not None:
        update_data["story"] = data.story
    if data.keyLearnings is not None:
        update_data["keyLearnings"] = data.keyLearnings
    
    # industry_insights fields
    if data.industry is not None:
        update_data["industry"] = data.industry
    if data.trends is not None:
        update_data["trends"] = data.trends
    if data.skills is not None:
        update_data["skills"] = data.skills
    if data.insights is not None:
        update_data["insights"] = data.insights
    if data.futureOutlook is not None:
        update_data["futureOutlook"] = data.futureOutlook
    
    # q_and_a fields
    if data.question is not None:
        update_data["question"] = data.question
    if data.answer is not None:
        update_data["answer"] = data.answer
    
    # common fields
    if data.tags is not None:
        update_data["tags"] = data.tags
    if data.content is not None:
        update_data["content"] = data.content
    if data.mentions is not None:
        update_data["mentions"] = data.mentions
    if data.mediaLinks is not None:
        update_data["mediaLinks"] = data.mediaLinks
    if data.referenceLink is not None:
        update_data["referenceLink"] = data.referenceLink
    
    update_data["updatedAt"] = datetime.utcnow()
    
    alumni_posts.update_one(
        {"_id": ObjectId(post_id)},
        {"$set": update_data}
    )
    
    return {
        "success": True,
        "message": "Post updated successfully"
    }


@router.delete("/posts/{post_id}")
async def delete_post(post_id: str, current_user: dict = Depends(require_alumni)):
    """
    Delete a post (only by the author)
    """
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")
    
    if not post:
        raise HTTPException(404, "Post not found")
    
    # Check if current user is the author
    if post["alumniId"] != current_user.get("sub"):
        raise HTTPException(403, "You can only delete your own posts")
    
    alumni_posts.delete_one({"_id": ObjectId(post_id)})
    
    return {
        "success": True,
        "message": "Post deleted successfully"
    }


@router.post("/posts/{post_id}/react")
async def react_to_post(post_id: str, data: ReactionSchema, current_user: dict = Depends(get_current_user)):
    """
    React to a post (like or helpful)
    """
    if data.type not in ["like", "helpful"]:
        raise HTTPException(400, "Invalid reaction type. Must be 'like' or 'helpful'")
    
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")
    
    if not post:
        raise HTTPException(404, "Post not found")
    
    user_id = current_user.get("sub") or current_user.get("email")
    liked_by = post.get("likedBy", []) if isinstance(post.get("likedBy"), list) else []
    already_liked = user_id in liked_by

    profile = users.find_one({"email": current_user.get("email")}) or {}
    display_name = (
        f"{profile.get('firstName', '')} {profile.get('lastName', '')}".strip()
        or profile.get("name")
        or current_user.get("email")
        or "User"
    )

    if data.type != "like":
        raise HTTPException(400, "Only 'like' reaction is supported in this version")

    if already_liked:
        alumni_posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$pull": {
                    "likedBy": user_id,
                    "likeUsers": {"userId": user_id}
                },
                "$inc": {"likes": -1},
                "$set": {"updatedAt": datetime.utcnow()}
            }
        )
        action = "removed"
    else:
        alumni_posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$addToSet": {
                    "likedBy": user_id,
                    "likeUsers": {"userId": user_id, "userName": display_name}
                },
                "$inc": {"likes": 1},
                "$set": {"updatedAt": datetime.utcnow()}
            }
        )
        action = "added"
    
    return {
        "success": True,
        "message": f"Reaction {action}: {data.type}"
    }


@router.post("/posts/{post_id}/comment")
async def comment_on_post(post_id: str, data: CommentSchema, current_user: dict = Depends(get_current_user)):
    """
    Add a comment to a post
    """
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")
    
    if not post:
        raise HTTPException(404, "Post not found")

    # Migrate legacy numeric comment fields to list-based structure when needed
    if not isinstance(post.get("comments"), list):
        legacy_comments_count = int(post.get("commentsCount", post.get("comments", 0)) or 0)
        alumni_posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$set": {
                    "comments": [],
                    "commentsCount": legacy_comments_count
                }
            }
        )
    
    profile = users.find_one({"email": current_user.get("email")}) or {}
    display_name = (
        f"{profile.get('firstName', '')} {profile.get('lastName', '')}".strip()
        or profile.get("name")
        or current_user.get("email")
        or "User"
    )

    comment = {
        "id": str(ObjectId()),
        "userId": current_user.get("sub"),
        "userName": display_name,
        "userRole": current_user.get("role"),
        "userPhoto": profile.get("profilePhoto") or profile.get("avatar"),
        "comment": data.comment,
        "createdAt": datetime.utcnow(),
        "replies": []
    }

    alumni_posts.update_one(
        {"_id": ObjectId(post_id)},
        {
            "$push": {"comments": comment},
            "$inc": {"commentsCount": 1},
            "$set": {"updatedAt": datetime.utcnow()}
        }
    )
    
    return {
        "success": True,
        "message": "Comment added successfully",
        "comment": {
            **comment,
            "createdAt": comment["createdAt"].isoformat()
        }
    }


@router.post("/posts/{post_id}/comment/{comment_id}/reply")
async def reply_to_comment(post_id: str, comment_id: str, data: ReplySchema, current_user: dict = Depends(get_current_user)):
    """Reply to an existing comment."""
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")

    if not post:
        raise HTTPException(404, "Post not found")

    profile = users.find_one({"email": current_user.get("email")}) or {}
    display_name = (
        f"{profile.get('firstName', '')} {profile.get('lastName', '')}".strip()
        or profile.get("name")
        or current_user.get("email")
        or "User"
    )

    reply = {
        "id": str(ObjectId()),
        "userId": current_user.get("sub"),
        "userName": display_name,
        "userRole": current_user.get("role"),
        "reply": data.reply,
        "createdAt": datetime.utcnow()
    }

    result = alumni_posts.update_one(
        {"_id": ObjectId(post_id), "comments.id": comment_id},
        {
            "$push": {"comments.$.replies": reply},
            "$set": {"updatedAt": datetime.utcnow()}
        }
    )

    if result.modified_count == 0:
        raise HTTPException(404, "Comment not found")

    return {
        "success": True,
        "message": "Reply added successfully",
        "reply": {
            **reply,
            "createdAt": reply["createdAt"].isoformat()
        }
    }


@router.post("/posts/{post_id}/view")
async def track_post_view(post_id: str, current_user: dict = Depends(get_current_user)):
    """
    Track a post view from feed/card exposure
    Only increments view count once per unique user
    """
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")

    if not post:
        raise HTTPException(404, "Post not found")

    user_id = current_user.get("sub")
    viewed_by = post.get("viewedBy", [])

    # Only increment view if this user hasn't already viewed it
    if user_id and user_id not in viewed_by:
        alumni_posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$inc": {"views": 1},
                "$push": {"viewedBy": user_id},
                "$set": {"updatedAt": datetime.utcnow()}
            }
        )
    else:
        # For anonymous users, always increment (since we can't track them)
        if not user_id:
            alumni_posts.update_one(
                {"_id": ObjectId(post_id)},
                {
                    "$inc": {"views": 1},
                    "$set": {"updatedAt": datetime.utcnow()}
                }
            )

    return {
        "success": True,
        "message": "View tracked"
    }


@router.post("/posts/{post_id}/share")
async def share_post(post_id: str, data: ShareSchema = ShareSchema(), current_user: dict = Depends(get_current_user)):
    """
    Track a share action on a post
    """
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")

    if not post:
        raise HTTPException(404, "Post not found")

    alumni_posts.update_one(
        {"_id": ObjectId(post_id)},
        {
            "$inc": {"shares": 1},
            "$push": {
                "shareEvents": {
                    "userId": current_user.get("sub"),
                    "channel": data.channel,
                    "createdAt": datetime.utcnow(),
                }
            },
            "$set": {"updatedAt": datetime.utcnow()}
        }
    )

    return {
        "success": True,
        "message": "Post shared"
    }


@router.get("/posts/analytics/my")
async def get_my_post_analytics(current_user: dict = Depends(require_alumni)):
    """Personal analytics for the currently logged in alumni user."""
    alumni_user_id = current_user.get("sub")
    posts = list(alumni_posts.find({"alumniId": alumni_user_id}))

    total_posts = len(posts)
    total_views = 0
    total_likes = 0
    total_comments = 0
    by_type = {
        "career_advice": 0,
        "success_story": 0,
        "industry_insights": 0,
        "q_and_a": 0,
    }

    top_posts = []
    for post in posts:
        _normalize_post_engagement(post)
        views = int(post.get("views", 0) or 0)
        likes = int(post.get("likes", 0) or 0)
        comments_count = int(post.get("commentsCount", 0) or 0)

        total_views += views
        total_likes += likes
        total_comments += comments_count

        post_type = post.get("postType")
        if post_type in by_type:
            by_type[post_type] += 1

        score = views + (likes * 2) + (comments_count * 3)
        top_posts.append({
            "id": str(post.get("_id")),
            "title": post.get("topic") or post.get("question") or post.get("industry") or "Untitled Post",
            "postType": post_type,
            "views": views,
            "likes": likes,
            "comments": comments_count,
            "score": score,
            "createdAt": post.get("createdAt").isoformat() if isinstance(post.get("createdAt"), datetime) else post.get("createdAt")
        })

    top_posts = sorted(top_posts, key=lambda p: p["score"], reverse=True)[:5]

    return {
        "success": True,
        "analytics": {
            "totalPosts": total_posts,
            "totalViews": total_views,
            "totalLikes": total_likes,
            "totalComments": total_comments,
            "averageViewsPerPost": round(total_views / total_posts, 2) if total_posts else 0,
            "engagementRate": round(((total_likes + total_comments) / total_views) * 100, 2) if total_views else 0,
            "postTypeBreakdown": by_type,
            "topPosts": top_posts
        }
    }
