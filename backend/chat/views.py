from django.http import JsonResponse
from django.contrib.auth import get_user_model
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated

def hello(request):
    return JsonResponse({"message": "Backend listo"})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def users_list(request):
    User = get_user_model()
    users = User.objects.exclude(id=request.user.id).values('id', 'username')
    return JsonResponse(list(users), safe=False)

# Create your views here.
