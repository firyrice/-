from openai import AsyncOpenAI
from typing import Optional
from app.config import settings


class ImageGenerationService:
    """Service for generating images using image generation models"""

    def __init__(self):
        self.client = AsyncOpenAI(
            api_key=settings.LLM_API_KEY,
            base_url=settings.LLM_BASE_URL
        )

    async def generate_image(
        self,
        model: str,
        prompt: str,
        size: str = "1024x1024",
        quality: str = "standard",
        n: int = 1
    ) -> dict:
        """
        Generate image using the API

        Args:
            model: Model name (e.g., 'nano-banana')
            prompt: Text prompt for image generation
            size: Image size (e.g., '1024x1024', '512x512')
            quality: Image quality ('standard' or 'hd')
            n: Number of images to generate

        Returns:
            Dict containing image URLs or base64 data
        """
        try:
            response = await self.client.images.generate(
                model=model,
                prompt=prompt,
                size=size,
                quality=quality,
                n=n
            )

            # Extract image URLs from response
            images = []
            for image_data in response.data:
                if hasattr(image_data, 'url') and image_data.url:
                    images.append({
                        "type": "url",
                        "data": image_data.url
                    })
                elif hasattr(image_data, 'b64_json') and image_data.b64_json:
                    images.append({
                        "type": "base64",
                        "data": image_data.b64_json
                    })

            return {
                "success": True,
                "images": images,
                "model": model,
                "prompt": prompt
            }

        except Exception as e:
            raise Exception(f"Image generation error: {str(e)}")
