"""Development SMS sender: logs that a message was sent, never the code itself.

Production swaps this for a real provider adapter (per country) behind the same interface.
"""

import logging

logger = logging.getLogger(__name__)


class LogSmsSender:
    async def send(self, phone: str, message: str) -> None:
        logger.info("sms_sent", extra={"to_last4": phone[-4:], "length": len(message)})
