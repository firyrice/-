from openai import AsyncOpenAI
from typing import List, Dict, AsyncGenerator, Optional
from app.config import settings


class LLMService:
    """Service for interacting with LLM API"""

    def __init__(self):
        self.client = AsyncOpenAI(
            api_key=settings.LLM_API_KEY,
            base_url=settings.LLM_BASE_URL
        )

    async def chat_completion(
        self,
        model: str,
        messages: List[Dict],
        stream: bool = True,
        temperature: float = 1.0,
        top_p: float = 1.0,
        top_k: int = 40
    ):
        """
        Send streaming chat completion request to LLM API

        Args:
            model: Model name (e.g., 'gemini-3.0-pro')
            messages: List of message dictionaries
            stream: Whether to stream the response (must be True for this method)
            temperature: Sampling temperature (0.0-2.0)
            top_p: Top-p sampling (0.0-1.0)
            top_k: Top-k sampling (1-100)

        Yields:
            Dict with 'type' (thinking/content) and 'content' (text)
        """
        try:
            response = await self.client.chat.completions.create(
                model=model,
                messages=messages,
                stream=True,
                temperature=temperature,
                top_p=top_p,
                extra_body={"top_k": top_k}
            )

            async for chunk in self._stream_response(response):
                yield chunk

        except Exception as e:
            raise Exception(f"LLM API error: {str(e)}")

    async def chat_completion_non_stream(
        self,
        model: str,
        messages: List[Dict],
        temperature: float = 1.0,
        top_p: float = 1.0,
        top_k: int = 40
    ) -> str:
        """
        Send non-streaming chat completion request to LLM API

        Args:
            model: Model name (e.g., 'gemini-3.0-pro')
            messages: List of message dictionaries
            temperature: Sampling temperature (0.0-2.0)
            top_p: Top-p sampling (0.0-1.0)
            top_k: Top-k sampling (1-100)

        Returns:
            Complete response text
        """
        try:
            response = await self.client.chat.completions.create(
                model=model,
                messages=messages,
                stream=False,
                temperature=temperature,
                top_p=top_p,
                extra_body={"top_k": top_k}
            )
            return response.choices[0].message.content
        except Exception as e:
            raise Exception(f"LLM API error: {str(e)}")

    async def _stream_response(self, response) -> AsyncGenerator[Dict, None]:
        """
        Stream response chunks from LLM API

        Args:
            response: AsyncStream response object

        Yields:
            Dict with 'type' (thinking/content) and 'content' (text)
        """
        try:
            async for chunk in response:
                # Check if choices list is not empty and has content
                if chunk.choices and len(chunk.choices) > 0:
                    choice = chunk.choices[0]

                    # Check for reasoning/thinking content (for models like o1)
                    if hasattr(choice.delta, 'reasoning_content') and choice.delta.reasoning_content:
                        yield {
                            "type": "thinking",
                            "content": choice.delta.reasoning_content
                        }

                    # Regular content
                    elif choice.delta.content:
                        yield {
                            "type": "content",
                            "content": choice.delta.content
                        }
        except Exception as e:
            raise Exception(f"Stream error: {str(e)}")

    def format_messages(
        self,
        conversation_history: List[Dict],
        new_message_content: str | List[Dict],
        system_prompt: Optional[str] = None
    ) -> List[Dict]:
        """
        Format messages for LLM API

        Args:
            conversation_history: Previous messages
            new_message_content: New message content (text or multimodal content array)
            system_prompt: Optional system prompt

        Returns:
            Formatted messages list
        """
        messages = []

        # Add system prompt if provided
        if system_prompt:
            messages.append({
                "role": "system",
                "content": system_prompt
            })

        # Add conversation history
        for msg in conversation_history:
            messages.append({
                "role": msg["role"],
                "content": msg["content"]
            })

        # Add new user message
        messages.append({
            "role": "user",
            "content": new_message_content
        })

        return messages
