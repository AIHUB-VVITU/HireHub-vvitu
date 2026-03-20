"""
Alumni Posts Routes
CRUD operations for alumni posts (Alumni Talks)
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from shared.middleware.auth import require_alumni
from shared.core.database import alumni_posts
from datetime import datetime
from bson import ObjectId

router = APIRouter()


class AlumniPostSchema(BaseModel):
    postType: str  # "career_advice", "success_story", "industry_insights", "q_and_a"
    # career_advice fields
    topic: Optional[str] = None
    advice: Optional[str] = None
    targetAudience: Optional[List[str]] = []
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


class PostUpdateSchema(BaseModel):
    topic: Optional[str] = None
    advice: Optional[str] = None
    targetAudience: Optional[List[str]] = None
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


class ReactionSchema(BaseModel):
    type: str  # "like", "helpful"


class CommentSchema(BaseModel):
    comment: str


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
    
    # Base post structure
    post = {
        "alumniId": alumni_user_id,
        "authorName": f"{current_user.get('firstName', '')} {current_user.get('lastName', '')}".strip(),
        "authorCompany": current_user.get("currentCompany", ""),
        "authorPosition": current_user.get("currentPosition", ""),
        "isVerified": current_user.get("isVerified", False),
        "postType": data.postType,
        "tags": data.tags,
        "likes": 0,
        "comments": 0,
        "views": 0,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow(),
        "visibility": "public"
    }
    
    # Add type-specific fields
    if data.postType == "career_advice":
        post.update({
            "topic": data.topic,
            "advice": data.advice,
            "targetAudience": data.targetAudience or []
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
            {"authorName": search_regex},
            {"currentCompany": search_regex},
            {"authorCompany": search_regex},
            {"industry": search_regex}
        ]
    
    posts = list(alumni_posts.find(query).sort("createdAt", -1).limit(limit))
    
    # Convert ObjectId and datetime to strings
    for post in posts:
        post["_id"] = str(post["_id"])
        if post.get("authorId"):
            post["authorId"] = str(post["authorId"])
        if post.get("alumniId"):  # Handle both field names
            post["alumniId"] = str(post["alumniId"])
        if post.get("createdAt"):
            post["createdAt"] = post["createdAt"].isoformat()
        if post.get("updatedAt"):
            post["updatedAt"] = post["updatedAt"].isoformat()
    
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
    
    # Convert ObjectId and datetime to strings
    for post in posts:
        post["_id"] = str(post["_id"])
        post["alumniId"] = str(post["alumniId"])
        if post.get("createdAt"):
            post["createdAt"] = post["createdAt"].isoformat()
        if post.get("updatedAt"):
            post["updatedAt"] = post["updatedAt"].isoformat()
    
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
    
    # Convert ObjectId and datetime to strings
    post["_id"] = str(post["_id"])
    post["alumniId"] = str(post["alumniId"])
    if post.get("createdAt"):
        post["createdAt"] = post["createdAt"].isoformat()
    if post.get("updatedAt"):
        post["updatedAt"] = post["updatedAt"].isoformat()
    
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
    if data.targetAudience is not None:
        update_data["targetAudience"] = data.targetAudience
    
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
async def react_to_post(post_id: str, data: ReactionSchema):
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
    
    # Increment reaction count
    field = f"reactions.{data.type}s"
    alumni_posts.update_one(
        {"_id": ObjectId(post_id)},
        {"$inc": {field: 1}}
    )
    
    return {
        "success": True,
        "message": f"Reacted with {data.type}"
    }


@router.post("/posts/{post_id}/comment")
async def comment_on_post(post_id: str, data: CommentSchema, current_user: dict = Depends(require_alumni)):
    """
    Add a comment to a post
    """
    try:
        post = alumni_posts.find_one({"_id": ObjectId(post_id)})
    except:
        raise HTTPException(400, "Invalid post ID")
    
    if not post:
        raise HTTPException(404, "Post not found")
    
    comment = {
        "userId": current_user.get("sub"),
        "userName": f"{current_user.get('firstName', '')} {current_user.get('lastName', '')}",
        "comment": data.comment,
        "createdAt": datetime.utcnow()
    }
    
    alumni_posts.update_one(
        {"_id": ObjectId(post_id)},
        {"$push": {"comments": comment}}
    )
    
    return {
        "success": True,
        "message": "Comment added successfully"
    }
