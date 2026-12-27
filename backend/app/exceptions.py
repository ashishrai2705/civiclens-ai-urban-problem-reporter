"""
Error handling and custom exceptions.
"""

from fastapi import HTTPException, status


class CivicLensException(Exception):
    """Base exception for CivicLens."""
    def __init__(self, message: str, status_code: int = 400):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class UserNotFound(CivicLensException):
    def __init__(self):
        super().__init__("User not found", status.HTTP_404_NOT_FOUND)


class EmailAlreadyExists(CivicLensException):
    def __init__(self):
        super().__init__("Email already registered", status.HTTP_400_BAD_REQUEST)


class UsernameAlreadyExists(CivicLensException):
    def __init__(self):
        super().__init__("Username already taken", status.HTTP_400_BAD_REQUEST)


class InvalidCredentials(CivicLensException):
    def __init__(self):
        super().__init__("Invalid email or password", status.HTTP_401_UNAUTHORIZED)


class TokenExpired(CivicLensException):
    def __init__(self):
        super().__init__("Token has expired", status.HTTP_401_UNAUTHORIZED)


class InvalidToken(CivicLensException):
    def __init__(self):
        super().__init__("Invalid token", status.HTTP_401_UNAUTHORIZED)


class Unauthorized(CivicLensException):
    def __init__(self):
        super().__init__("Unauthorized", status.HTTP_401_UNAUTHORIZED)


class Forbidden(CivicLensException):
    def __init__(self, message: str = "Forbidden"):
        super().__init__(message, status.HTTP_403_FORBIDDEN)


class ReportNotFound(CivicLensException):
    def __init__(self):
        super().__init__("Report not found", status.HTTP_404_NOT_FOUND)


class InvalidInput(CivicLensException):
    def __init__(self, message: str = "Invalid input"):
        super().__init__(message, status.HTTP_400_BAD_REQUEST)


class DuplicateReport(CivicLensException):
    def __init__(self):
        super().__init__("Similar report already exists nearby", status.HTTP_409_CONFLICT)


class FileTooLarge(CivicLensException):
    def __init__(self):
        super().__init__("File too large", status.HTTP_413_REQUEST_ENTITY_TOO_LARGE)


class InvalidFileType(CivicLensException):
    def __init__(self):
        super().__init__("Invalid file type", status.HTTP_400_BAD_REQUEST)


class CommentNotFound(CivicLensException):
    def __init__(self):
        super().__init__("Comment not found", status.HTTP_404_NOT_FOUND)


class VoteNotFound(CivicLensException):
    def __init__(self):
        super().__init__("Vote not found", status.HTTP_404_NOT_FOUND)


class NotificationNotFound(CivicLensException):
    def __init__(self):
        super().__init__("Notification not found", status.HTTP_404_NOT_FOUND)
