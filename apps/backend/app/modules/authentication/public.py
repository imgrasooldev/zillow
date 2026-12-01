"""What other modules may use from the authentication module."""

from app.modules.authentication.presentation.api.v1.routes import router
from app.modules.authentication.presentation.dependencies import (
    CurrentUser,
    get_current_user,
    require_roles,
)

__all__ = ["CurrentUser", "get_current_user", "require_roles", "router"]
