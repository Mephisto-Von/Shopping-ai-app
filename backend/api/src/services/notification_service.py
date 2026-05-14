from typing import Optional


async def send_push_notification(
    user_id: int,
    title: str,
    body: str,
    data: Optional[dict] = None,
):
    import logging

    logger = logging.getLogger(__name__)
    logger.info(f"Notification to user {user_id}: {title} - {body}")

    try:
        import boto3
        from botocore.exceptions import ClientError

        from src.core.config import settings

        if settings.s3_endpoint and settings.s3_access_key:
            client = boto3.client(
                "sns",
                endpoint_url=settings.s3_endpoint,
                aws_access_key_id=settings.s3_access_key,
                aws_secret_access_key=settings.s3_secret_key,
                region_name="us-east-1",
            )
            client.publish(
                TopicArn=f"arn:aws:sns:us-east-1:000000000000:user-{user_id}",
                Message=body,
                Subject=title,
                MessageAttributes={
                    "data": {
                        "DataType": "String",
                        "StringValue": str(data or {}),
                    }
                },
            )
    except ImportError:
        pass
    except Exception as e:
        logger.warning(f"Failed to send push notification: {e}")


async def send_sms(phone: str, message: str):
    import logging

    logger = logging.getLogger(__name__)
    logger.info(f"SMS to {phone}: {message}")


async def send_email(email: str, subject: str, body: str):
    import logging

    logger = logging.getLogger(__name__)
    logger.info(f"Email to {email}: {subject} - {body}")
