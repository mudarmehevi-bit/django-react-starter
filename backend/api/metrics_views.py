from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import RenderMetric


class MetricsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        metrics = RenderMetric.objects.all()[:50]
        data = [
            {
                "id": m.id,
                "component_name": m.component_name,
                "phase": m.phase,
                "actual_duration": m.actual_duration,
                "base_duration": m.base_duration,
                "created_at": m.created_at.isoformat(),
            }
            for m in metrics
        ]
        return Response({"results": data}, status=status.HTTP_200_OK)

    def post(self, request):
        component_name = (
            request.data.get("component_name")
            or request.data.get("component")
            or request.data.get("id")
            or "BookList"
        )
        phase = request.data.get("phase", "update")
        raw_duration = (
            request.data.get("actual_duration")
            if request.data.get("actual_duration") is not None
            else request.data.get("duration", 0.0)
        )
        raw_base = (
            request.data.get("base_duration")
            if request.data.get("base_duration") is not None
            else raw_duration
        )

        try:
            actual_duration = float(raw_duration)
            base_duration = float(raw_base)
        except (TypeError, ValueError):
            return Response(
                {"detail": "Duration values must be numeric."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        metric = RenderMetric.objects.create(
            component_name=str(component_name)[:120],
            phase=str(phase)[:32],
            actual_duration=actual_duration,
            base_duration=base_duration,
        )

        return Response(
            {
                "id": metric.id,
                "component_name": metric.component_name,
                "phase": metric.phase,
                "actual_duration": metric.actual_duration,
                "base_duration": metric.base_duration,
                "created_at": metric.created_at.isoformat(),
            },
            status=status.HTTP_201_CREATED,
        )