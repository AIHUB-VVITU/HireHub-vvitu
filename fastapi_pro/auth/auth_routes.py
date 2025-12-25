from fastapi import APIRouter, HTTPException
from datetime import datetime, timedelta
from jose import jwt
import bcrypt

from schemas.auth_schema import SignupSchema, LoginSchema, TokenSchema
from core.database import users, profiles
from core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ------------------------
# PASSWORD HELPERS
# ------------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(
        password.encode("utf-8"),
        hashed.encode("utf-8")
    )


# ------------------------
# JWT
# ------------------------
def create_access_token(data: dict):
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = data.copy()
    payload.update({"exp": expire})
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# ------------------------
# SIGNUP
# ------------------------
@router.post("/signup")
def signup(data: SignupSchema):

    # ✅ CHECK EMAIL DUPLICATE
    if users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already exists")

    # ✅ CHECK ROLL NUMBER DUPLICATE
    if users.find_one({"rollNumber": data.rollNumber}):
        raise HTTPException(status_code=400, detail="Roll number already exists")

    # ✅ INSERT USER
    users.insert_one({
        "firstName": data.firstName,
        "lastName": data.lastName,
        "email": data.email,
        "phone": data.phone,
        "rollNumber": data.rollNumber,
        "branch": data.branch,
        "password": hash_password(data.password),
        "role": "student",
        "createdAt": datetime.utcnow()
    })

    # ✅ INSERT PROFILE
    profiles.insert_one({
        "email": data.email,
        "rollNumber": data.rollNumber,
        "branch": data.branch,
        "cgpa": 0,
        "backlogs": 0,
        "skills": [],
        "createdAt": datetime.utcnow()
    })

    return {
        "success": True,
        "message": "Account created successfully"
    }


# ------------------------
# LOGIN
# ------------------------
@router.post("/login", response_model=TokenSchema)
def login(data: LoginSchema):
    user = users.find_one({"email": data.email})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({
        "email": user["email"],
        "rollNumber": user["rollNumber"],
        "role": user["role"]
    })

    return {
        "access_token": token,
        "token_type": "bearer"
    }
