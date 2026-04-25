import os
import sys
import json
from google import genai
from google.genai import types

api_key=os.environ.get("GEMINI_API_KEY", "")
client = genai.Client(api_key=api_key)

response = client.models.generate_content(
    model='gemini-2.5-flash',
    contents='Respond with a large JSON object.',
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        temperature=0.2,
        max_output_tokens=4096,
    )
)
print(repr(response.text))
