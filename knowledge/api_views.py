from rest_framework import permissions, status
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from knowledge import services


def _data(article):
    return {
        "id": article.id,
        "title": article.title,
        "category": article.category,
        "content": article.content,
        "is_published": article.is_published,
        "created_by_name": article.created_by.username if article.created_by else None,
        "created_at": article.created_at,
        "updated_at": article.updated_at,
    }


def _to_api_error(error):
    if isinstance(error, PermissionError):
        return PermissionDenied(str(error))
    if isinstance(error, LookupError):
        return NotFound(str(error))
    return ValidationError(str(error))


class ArticleListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        articles = services.list_articles(request.user)
        return Response([_data(a) for a in articles])

    def post(self, request):
        try:
            article = services.create_article(request.user, request.data)
        except (ValueError, PermissionError) as error:
            raise _to_api_error(error)
        return Response(_data(article), status=status.HTTP_201_CREATED)


class ArticleDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            article = services.get_article(pk, request.user)
        except LookupError as error:
            raise _to_api_error(error)
        return Response(_data(article))

    def patch(self, request, pk):
        try:
            article = services.update_article(request.user, pk, request.data)
        except (ValueError, PermissionError, LookupError) as error:
            raise _to_api_error(error)
        return Response(_data(article))

    def delete(self, request, pk):
        try:
            services.delete_article(request.user, pk)
        except (PermissionError, LookupError) as error:
            raise _to_api_error(error)
        return Response(status=status.HTTP_204_NO_CONTENT)