from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import PushSubscription


class PushSubscriptionView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        endpoint = request.data.get('endpoint')
        keys = request.data.get('keys')

        # Check whether the browser sent the required information.
        if not endpoint or not isinstance(keys, dict):
            return Response(
                {"error": "Invalid subscription data."},
                status=status.HTTP_400_BAD_REQUEST
            )

        p256dh = keys.get('p256dh')
        auth = keys.get('auth')

        if not p256dh or not auth:
            return Response(
                {"error": "Subscription keys are missing."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check whether this browser subscription already exists.
        existing = PushSubscription.objects.filter(
            endpoint=endpoint
        ).first()

        if existing:

            # Never allow another account to take ownership of it.
            if existing.user != request.user:
                return Response(
                    {"error": "This subscription belongs to another account."},
                    status=status.HTTP_409_CONFLICT
                )

            existing.p256dh = p256dh
            existing.auth = auth
            existing.save()

        else:

            PushSubscription.objects.create(
                user=request.user,
                endpoint=endpoint,
                p256dh=p256dh,
                auth=auth
            )

        return Response(
            {"message": "Notifications enabled successfully."},
            status=status.HTTP_201_CREATED
        )

    def delete(self, request):

        endpoint = request.data.get('endpoint')

        if not endpoint:
            return Response(
                {"error": "Subscription endpoint is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        deleted_count, _ = PushSubscription.objects.filter(
            user=request.user,
            endpoint=endpoint
        ).delete()

        if deleted_count == 0:
            return Response(
                {"error": "Subscription not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response(
            {"message": "Notifications disabled successfully."},
            status=status.HTTP_200_OK
        )