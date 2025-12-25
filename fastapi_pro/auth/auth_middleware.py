from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from core.config import SECRET_KEY, ALGORITHM

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def student_auth(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email = payload.get("email")
        role = payload.get("role")
        roll = payload.get("rollNumber")

        if not email:
            raise HTTPException(401, "Invalid token")

        return {
            "email": email,
            "role": role,
            "rollNumber": roll  # may be None, that's OK
        }

    except JWTError:
        raise HTTPException(401, "Invalid or expired token")
