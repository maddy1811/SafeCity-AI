"""
auth/hashing.py — Password hashing and verification using bcrypt via passlib.

Never store plain-text passwords. Always hash before saving to DB.
"""
from passlib.context import CryptContext

# bcrypt is the industry standard for password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain_password: str) -> str:
    """Hash a plain-text password. Returns the bcrypt hash string."""
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Compare a plain password against a stored hash. Returns True if matching."""
    return pwd_context.verify(plain_password, hashed_password)
