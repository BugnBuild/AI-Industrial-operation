from __future__ import annotations

import hashlib
import hmac
import secrets
import time
from config import get_settings

PASSWORD_ALGORITHM = "pbkdf2_sha256"
ITERATIONS = 120_000


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), ITERATIONS)
    return f"{PASSWORD_ALGORITHM}${ITERATIONS}${salt}${digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algorithm, iterations, salt, digest = stored_hash.split("$", 3)
        if algorithm != PASSWORD_ALGORITHM:
            return False
        expected = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            int(iterations),
        ).hex()
        return hmac.compare_digest(expected, digest)
    except Exception:
        return False


def create_auth_token(username: str, lifespan_seconds: int = 24 * 60 * 60) -> str:
    settings = get_settings()
    expires_at = str(int(time.time()) + lifespan_seconds)
    payload = f"{username}|{expires_at}"
    signature = hmac.new(
        settings.secret_key.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256
    ).hexdigest()
    return f"{payload}|{signature}"


def verify_auth_token(token: str) -> str | None:
    settings = get_settings()
    try:
        username, expires_at, signature = token.split("|")
        expected_payload = f"{username}|{expires_at}"
        expected_signature = hmac.new(
            settings.secret_key.encode("utf-8"), expected_payload.encode("utf-8"), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(expected_signature, signature):
            return None
        if int(expires_at) < int(time.time()):
            return None
        return username
    except Exception:
        return None
