import base64
from typing import List, Dict
from pathlib import Path


class MultimodalService:
    """Service for handling multimodal content"""

    @staticmethod
    def file_to_base64(file_path: str) -> str:
        """
        Convert file to base64 string

        Args:
            file_path: Path to the file

        Returns:
            Base64 encoded string
        """
        with open(file_path, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")

    @staticmethod
    def create_multimodal_content(
        text: str,
        files: List[Dict] = None,
        image_urls: List[str] = None
    ) -> List[Dict]:
        """
        Create multimodal content array for LLM API

        Args:
            text: User's text input
            files: List of file dictionaries with 'file_path' and 'mime_type'
            image_urls: List of image URLs (can be base64 data URLs or regular URLs)

        Returns:
            Content array in OpenAI Vision API format
        """
        content_parts = []

        # Add text part
        if text:
            content_parts.append({
                "type": "text",
                "text": text
            })

        # Add file parts
        if files:
            for file in files:
                file_type = file.get("file_type")
                mime_type = file.get("mime_type")
                file_path = file.get("file_path")

                # Convert file to base64
                base64_data = MultimodalService.file_to_base64(file_path)

                if file_type == "image":
                    content_parts.append({
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime_type};base64,{base64_data}"
                        }
                    })
                elif file_type == "video":
                    # For video, some APIs might support video_url or treat as image frames
                    # Adjust based on actual API support
                    content_parts.append({
                        "type": "image_url",  # or "video_url" if supported
                        "image_url": {
                            "url": f"data:{mime_type};base64,{base64_data}"
                        }
                    })

        # Add image URL parts
        if image_urls:
            for url in image_urls:
                content_parts.append({
                    "type": "image_url",
                    "image_url": {
                        "url": url
                    }
                })

        return content_parts
