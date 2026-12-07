import json
import time
import logging

from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from pywebpush import webpush, WebPushException

from job_applications.models import Reminder, PushSubscription


logger = logging.getLogger(__name__)


class Command(BaseCommand):

    help = "Send push notifications for due reminders."

    def add_arguments(self, parser):

        parser.add_argument(
            "--once",
            action="store_true",
            help="Check reminders only once."
        )

        parser.add_argument(
            "--interval",
            type=int,
            default=30,
            help="Time between checks in seconds."
        )

    def handle(self, *args, **options):

        run_once = options["once"]
        interval = options["interval"]

        private_key = Path(settings.WEBPUSH_VAPID_PRIVATE_KEY)

        if not private_key.exists():
            raise CommandError(
                "VAPID private key not found."
            )

        self.stdout.write(
            self.style.SUCCESS(
                "JobTrack notification worker started."
            )
        )

        while True:

            self.check_due_reminders()

            if run_once:
                break

            time.sleep(interval)

    def check_due_reminders(self):

        current_time = timezone.now()

        reminders = Reminder.objects.filter(
            remind_at__lte=current_time,
            notification_sent_at__isnull=True
        ).select_related("user").order_by("remind_at")

        for reminder in reminders:

            subscriptions = PushSubscription.objects.filter(
                user=reminder.user
            )

            if not subscriptions.exists():

                self.stdout.write(
                    f"No subscription for: {reminder.title}"
                )

                continue

            notification_data = {
                "title": "JobTrack Reminder",
                "body": reminder.title,
                "url": "/reminders"
            }

            notification_sent = False

            for subscription in subscriptions:

                subscription_info = {
                    "endpoint": subscription.endpoint,
                    "keys": {
                        "p256dh": subscription.p256dh,
                        "auth": subscription.auth
                    }
                }

                try:

                    webpush(
                        subscription_info=subscription_info,
                        data=json.dumps(notification_data),
                        vapid_private_key=str(
                            settings.WEBPUSH_VAPID_PRIVATE_KEY
                        ),
                        vapid_claims={
                            "sub": settings.WEBPUSH_VAPID_EMAIL
                        }
                    )

                    notification_sent = True

                    self.stdout.write(
                        self.style.SUCCESS(
                            f"Notification sent: {reminder.title}"
                        )
                    )

                except WebPushException as error:

                    response = getattr(error, "response", None)

                    status_code = (
                        response.status_code
                        if response is not None
                        else None
                    )

                    if status_code in [404, 410]:

                        subscription.delete()

                        self.stdout.write(
                            "Removed expired push subscription."
                        )

                    else:

                        logger.exception(
                            "Push notification failed."
                        )

                except Exception:

                    logger.exception(
                        "Unexpected notification error."
                    )

            if notification_sent:

                reminder.notification_sent_at = timezone.now()

                reminder.save(
                    update_fields=["notification_sent_at"]
                )