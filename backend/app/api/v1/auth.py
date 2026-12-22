"""
Auth Router - Stage 5
=====================
Authentication endpoints with proper Pydantic schemas
"""

from datetime import timedelta
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import (
    verify_password, get_password_hash, create_access_token, create_refresh_token
)
from app.models.core import User
from app.schemas import (
    UserCreate, UserLogin, UserResponse, TokenResponse
)
from app.api.dependencies import get_current_active_user

router = APIRouter()


def _user_response(user: User, last_login=None) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.name,
        name=user.name,
        mobile=user.mobile,
        state=user.state,
        city=user.city,
        role=user.role,
        organization_id=user.organization_name,
        organization_name=user.organization_name,
        preferred_language=user.preferred_language,
        is_active=True,
        last_login=last_login,
        created_at=user.created_at,
        updated_at=user.updated_at
    )


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new user."""
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    user = User(
        id=str(uuid.uuid4()),
        name=user_data.full_name,
        email=user_data.email,
        mobile=user_data.mobile or "+919999999999",
        role=user_data.role,
        state="Unknown",
        city="Unknown",
        preferred_language="English",
        organization_name=user_data.organization_id,
        password_hash=get_password_hash(user_data.password)
    )
    
    db.add(user)
    await db.commit()
    await db.refresh(user)
    
    return _user_response(user)


@router.post("/login", response_model=TokenResponse)
async def login(login_data: UserLogin, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return access token."""
    result = await db.execute(select(User).where(User.email == login_data.email))
    user = result.scalar_one_or_none()
    
    if not user or not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.id})
    refresh_token = create_refresh_token(data={"sub": user.id})
    
    user_response = _user_response(user, last_login=user.updated_at)
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=user_response
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    """Get current authenticated user information."""
    return _user_response(current_user, last_login=current_user.updated_at)