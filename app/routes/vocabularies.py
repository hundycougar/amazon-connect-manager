from fastapi import APIRouter
from app.aws import vocabularies as vocab_service

router = APIRouter(prefix="/api/vocabularies", tags=["Vocabularies"])


@router.get("")
def search_vocabularies(state: str | None = None, name_starts_with: str | None = None):
    return vocab_service.search_vocabularies(state, name_starts_with)


@router.get("/{vocabulary_id}")
def get_vocabulary(vocabulary_id: str):
    return vocab_service.describe_vocabulary(vocabulary_id)


@router.delete("/{vocabulary_id}")
def delete_vocabulary(vocabulary_id: str):
    return vocab_service.delete_vocabulary(vocabulary_id)
