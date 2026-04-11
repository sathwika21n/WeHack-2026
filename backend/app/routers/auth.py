from fastapi import APIRouter

from app.core.config import get_settings
from app.core.security import create_access_token
from app.schemas.analyzer import AppleSignInIn, TokenOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/apple", response_model=TokenOut)
def sign_in_with_apple_stub(body: AppleSignInIn) -> TokenOut:
    """
    Stub: issues a JWT for the given Apple user id. Production must verify `identityToken`
    with Apple's JWKS and enforce nonce / audience checks.
    """
    _ = get_settings().verify_apple_tokens  # wire real verification when ready
    token = create_access_token(sub=f"apple:{body.apple_user_id}")
    return TokenOut(access_token=token)
