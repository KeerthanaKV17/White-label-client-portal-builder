import boto3
import uuid
from fastapi import UploadFile
from app.config import settings

try:
    from supabase import create_client, Client as SupabaseClient
    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False


def get_s3_client():
    return boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_REGION,
    )


def get_supabase_client():
    if not SUPABASE_AVAILABLE:
        raise RuntimeError("Supabase client not installed")
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)


async def upload_file(file: UploadFile, folder: str = "uploads") -> dict:
    content = await file.read()
    filename = f"{folder}/{uuid.uuid4()}_{file.filename}"

    if settings.STORAGE_BACKEND == "s3":
        s3 = get_s3_client()
        s3.put_object(
            Bucket=settings.S3_BUCKET_NAME,
            Key=filename,
            Body=content,
            ContentType=file.content_type,
        )
        url = f"https://{settings.S3_BUCKET_NAME}.s3.{settings.AWS_REGION}.amazonaws.com/{filename}"
    else:
        supabase = get_supabase_client()
        res = supabase.storage.from_(settings.SUPABASE_BUCKET).upload(
            filename, content, {"content-type": file.content_type}
        )
        url = supabase.storage.from_(settings.SUPABASE_BUCKET).get_public_url(filename)

    return {
        "url": url,
        "storage_path": filename,
        "filename": file.filename,
        "size": len(content),
        "mime_type": file.content_type,
    }


async def delete_file(storage_path: str):
    if settings.STORAGE_BACKEND == "s3":
        s3 = get_s3_client()
        s3.delete_object(Bucket=settings.S3_BUCKET_NAME, Key=storage_path)
    else:
        supabase = get_supabase_client()
        supabase.storage.from_(settings.SUPABASE_BUCKET).remove([storage_path])
