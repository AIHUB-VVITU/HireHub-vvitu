# mock_tests/mock_test_routes.py

from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from core.database import mock_tests, test_attempts
from auth.auth_middleware import student_auth, admin_auth

router = APIRouter(prefix="/mock-tests", tags=["Mock Tests"])


# ----------------------------------
# HELPER FUNCTIONS
# ----------------------------------
def serialize_test(t):
    return {
        "id": str(t["_id"]),
        "title": t.get("title"),
        "category": t.get("category"),
        "difficulty": t.get("difficulty"),
        "description": t.get("description"),
        "duration": t.get("duration"),  # in minutes
        "questionCount": len(t.get("questions", [])),
        "isActive": t.get("isActive", True),
        "createdBy": t.get("createdBy"),
        "createdAt": t.get("createdAt")
    }


def serialize_test_with_questions(t):
    return {
        "id": str(t["_id"]),
        "title": t.get("title"),
        "category": t.get("category"),
        "difficulty": t.get("difficulty"),
        "description": t.get("description"),
        "duration": t.get("duration"),
        "questions": [
            {
                "id": str(q["id"]),
                "question": q["question"],
                "options": q["options"]
            }
            for q in t.get("questions", [])
        ],
        "isActive": t.get("isActive", True)
    }


def calculate_score(test, answers):
    """Calculate test score based on answers"""
    correct = 0
    wrong = 0
    unattempted = 0
    
    questions = {str(q["id"]): q for q in test.get("questions", [])}
    
    for question_id, question in questions.items():
        user_answer = answers.get(question_id)
        correct_answer = question.get("correctAnswer")
        
        if not user_answer:
            unattempted += 1
        elif user_answer == correct_answer:
            correct += 1
        else:
            wrong += 1
    
    return {
        "correct": correct,
        "wrong": wrong,
        "unattempted": unattempted,
        "score": correct,
        "totalQuestions": len(questions)
    }


# ----------------------------------
# GET ALL MOCK TESTS
# ----------------------------------
@router.get("")
def get_all_mock_tests(user=Depends(student_auth)):
    """Get all active mock tests with last attempt info"""
    email = user["email"]
    
    all_tests = mock_tests.find({"isActive": True})
    result = []
    
    for test in all_tests:
        test_data = serialize_test(test)
        
        # Get last attempt for this user
        last_attempt = test_attempts.find_one(
            {"testId": str(test["_id"]), "studentEmail": email},
            sort=[("submittedAt", -1)]
        )
        
        if last_attempt:
            test_data["lastAttempt"] = {
                "score": last_attempt.get("score"),
                "percentage": round((last_attempt.get("score") / last_attempt.get("totalQuestions")) * 100, 1),
                "submittedAt": last_attempt.get("submittedAt")
            }
        
        result.append(test_data)
    
    return result


# ----------------------------------
# GET TEST BY ID (with questions)
# ----------------------------------
@router.get("/{test_id}")
def get_mock_test(test_id: str, user=Depends(student_auth)):
    """Get a specific mock test with questions (without correct answers)"""
    test = mock_tests.find_one({"_id": ObjectId(test_id)})
    
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    return serialize_test_with_questions(test)


# ----------------------------------
# GET TESTS BY CATEGORY
# ----------------------------------
@router.get("/category/{category}")
def get_tests_by_category(category: str, user=Depends(student_auth)):
    """Get all tests for a specific category"""
    tests = mock_tests.find({"category": category, "isActive": True})
    return [serialize_test(t) for t in tests]


# ----------------------------------
# SUBMIT TEST
# ----------------------------------
@router.post("/{test_id}/submit")
def submit_mock_test(test_id: str, data: dict, user=Depends(student_auth)):
    """Submit test and calculate score"""
    test = mock_tests.find_one({"_id": ObjectId(test_id)})
    
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    answers = data.get("answers", {})
    
    # Calculate score
    result = calculate_score(test, answers)
    
    # Save attempt
    attempt = {
        "testId": test_id,
        "testTitle": test.get("title"),
        "studentEmail": user["email"],
        "studentName": user.get("name", "Student"),
        "answers": answers,
        "score": result["score"],
        "totalQuestions": result["totalQuestions"],
        "correct": result["correct"],
        "wrong": result["wrong"],
        "unattempted": result["unattempted"],
        "submittedAt": datetime.utcnow()
    }
    
    test_attempts.insert_one(attempt)
    
    # Return result with time taken (calculate from test duration)
    return {
        "score": result["score"],
        "totalQuestions": result["totalQuestions"],
        "correct": result["correct"],
        "wrong": result["wrong"],
        "unattempted": result["unattempted"],
        "percentage": round((result["score"] / result["totalQuestions"]) * 100, 1),
        "timeTaken": f"{test.get('duration')} min"  # Can be improved with actual tracking
    }


# ----------------------------------
# GET TEST RESULTS
# ----------------------------------
@router.get("/{test_id}/results")
def get_test_results(test_id: str, user=Depends(student_auth)):
    """Get all attempts for a specific test by current user"""
    attempts = test_attempts.find(
        {"testId": test_id, "studentEmail": user["email"]}
    ).sort("submittedAt", -1)
    
    return [
        {
            "id": str(a["_id"]),
            "score": a.get("score"),
            "totalQuestions": a.get("totalQuestions"),
            "percentage": round((a.get("score") / a.get("totalQuestions")) * 100, 1),
            "correct": a.get("correct"),
            "wrong": a.get("wrong"),
            "unattempted": a.get("unattempted"),
            "submittedAt": a.get("submittedAt")
        }
        for a in attempts
    ]


# ----------------------------------
# GET MY ATTEMPTS
# ----------------------------------
@router.get("/my-attempts")
def get_my_attempts(user=Depends(student_auth)):
    """Get all test attempts by current user"""
    attempts = test_attempts.find(
        {"studentEmail": user["email"]}
    ).sort("submittedAt", -1)
    
    return [
        {
            "id": str(a["_id"]),
            "testTitle": a.get("testTitle"),
            "score": a.get("score"),
            "totalQuestions": a.get("totalQuestions"),
            "percentage": round((a.get("score") / a.get("totalQuestions")) * 100, 1),
            "submittedAt": a.get("submittedAt")
        }
        for a in attempts
    ]


# ----------------------------------
# CREATE TEST (ADMIN)
# ----------------------------------
@router.post("")
def create_mock_test(data: dict, admin=Depends(admin_auth)):
    """Admin creates a new mock test"""
    test = {
        "title": data.get("title"),
        "category": data.get("category"),
        "difficulty": data.get("difficulty", "Intermediate"),
        "description": data.get("description"),
        "duration": data.get("duration", 30),  # minutes
        "questions": data.get("questions", []),
        "isActive": True,
        "createdBy": admin.get("email"),
        "createdAt": datetime.utcnow()
    }
    
    result = mock_tests.insert_one(test)
    return {"message": "Test created successfully", "id": str(result.inserted_id)}
