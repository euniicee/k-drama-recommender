import os
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv
from pwdlib import PasswordHash

load_dotenv()

SECRET = os.getenv("JWT_SECRET")
ALGORITHM = "HS256"
TOKEN_HOURS = 24

password_hash = PasswordHash.recommended()
if not SECRET:
    raise RuntimeError("JWT_SECRET is missing from .env")

def hash_password(plain: str) -> str:
    return password_hash.hash(plain)

def verify_password(plain: str, hashed: str) -> bool:
    return password_hash.verify(plain, hashed)

def create_token(user_id: int) -> str:
    user_data = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_HOURS)
    }
    return jwt.encode(user_data, SECRET, algorithm=ALGORITHM)

def read_token(token: str) -> int | None:
    try:
        payload = jwt.decode(token, SECRET, algorithms=[ALGORITHM])
        return int(payload.get("sub"))
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None
    
    