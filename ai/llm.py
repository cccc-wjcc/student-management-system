"""
AI 大模型调用封装
支持 DeepSeek、OpenAI 兼容接口
"""

import json
from typing import Optional, List, Dict, Any
from urllib import request as url_request
from urllib.error import URLError
from config.settings import get_settings

settings = get_settings()


class LLMClient:
    """大模型客户端"""

    def __init__(self):
        self.provider = settings.AI_PROVIDER
        self.api_key = settings.AI_API_KEY
        self.model = settings.AI_MODEL
        self.api_base = settings.AI_API_BASE
        self.max_tokens = settings.AI_MAX_TOKENS
        self.temperature = settings.AI_TEMPERATURE

    def _build_headers(self) -> Dict[str, str]:
        return {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }

    def _build_payload(self, messages: List[Dict], **kwargs) -> Dict:
        return {
            "model": self.model,
            "messages": messages,
            "max_tokens": kwargs.get("max_tokens", self.max_tokens),
            "temperature": kwargs.get("temperature", self.temperature),
            "stream": False
        }

    def chat(self, messages: List[Dict], **kwargs) -> Optional[str]:
        """
        对话调用
        :param messages: [{"role": "system", "content": "..."}, {"role": "user", "content": "..."}]
        :return: 模型回复内容
        """
        if not self.api_key or self.api_key == "sk-your-api-key-here":
            return self._mock_chat(messages)

        headers = self._build_headers()
        payload = self._build_payload(messages, **kwargs)

        try:
            req = url_request.Request(
                f"{self.api_base}/chat/completions",
                data=json.dumps(payload).encode("utf-8"),
                headers=headers,
                method="POST"
            )
            with url_request.urlopen(req, timeout=30) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                return result["choices"][0]["message"]["content"]
        except URLError as e:
            return f"⚠️ AI 服务连接失败: {str(e)}\n提示：请检查 AI_API_KEY 配置是否正确。"
        except Exception as e:
            return f"⚠️ AI 调用异常: {str(e)}"

    def _mock_chat(self, messages: List[Dict]) -> str:
        """未配置 API Key 时的模拟回复"""
        user_msg = ""
        for m in messages:
            if m["role"] == "user":
                user_msg = m.get("content", "")

        return (
            f"📝 **AI 助手回复**\n\n"
            f"你问的是：{user_msg[:50]}{'...' if len(user_msg) > 50 else ''}\n\n"
            f"✅ 我已收到你的消息。当前使用的是**模拟模式**，如需接入真实 AI 能力，"
            f"请在 `.env` 文件中配置你的 API Key：\n\n"
            f"```\nAI_API_KEY=你的API密钥\nAI_PROVIDER=deepseek  # 或 openai\n```\n\n"
            f"配置后重启服务即可使用真实 AI 功能。"
        )

    def chat_stream(self, messages: List[Dict], **kwargs):
        """
        流式对话调用（生成器，用于 SSE）
        """
        if not self.api_key or self.api_key == "sk-your-api-key-here":
            yield self._mock_chat(messages)
            return

        headers = self._build_headers()
        payload = self._build_payload(messages, **kwargs)
        payload["stream"] = True

        try:
            req = url_request.Request(
                f"{self.api_base}/chat/completions",
                data=json.dumps(payload).encode("utf-8"),
                headers=headers,
                method="POST"
            )
            with url_request.urlopen(req, timeout=60) as resp:
                buffer = ""
                while True:
                    chunk = resp.read(1).decode("utf-8", errors="ignore")
                    if not chunk:
                        break
                    buffer += chunk
                    if buffer.endswith("\n\n"):
                        for line in buffer.strip().split("\n"):
                            if line.startswith("data: "):
                                data = line[6:]
                                if data == "[DONE]":
                                    return
                                try:
                                    obj = json.loads(data)
                                    delta = obj["choices"][0]["delta"].get("content", "")
                                    if delta:
                                        yield delta
                                except json.JSONDecodeError:
                                    pass
                        buffer = ""
        except Exception as e:
            yield f"⚠️ AI 流式响应异常: {str(e)}"


llm_client = LLMClient()
