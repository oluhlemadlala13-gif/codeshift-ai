from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
import os

app = FastAPI(title="CodeShift AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://codeshift-ai.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise RuntimeError("OPENAI_API_KEY is not set.")

client = OpenAI(api_key=api_key)


class CodeRequest(BaseModel):
    code: str
    source_lang: str
    target_lang: str


@app.get("/")
def root():
    return {"message": "CodeShift AI backend is running."}


@app.post("/translate")
def translate_code(request: CodeRequest):
    code = request.code.strip()
    source = request.source_lang.strip()
    target = request.target_lang.strip()

    if not code:
        raise HTTPException(status_code=400, detail="Code input cannot be empty.")

    prompt = f"""
You are CodeShift AI, a code translation and explanation assistant.

Translate the following code from {source} to {target}.
Keep the same logic.
Then explain the translated code simply.

Return the response in exactly this format:

---TRANSLATED CODE---
<translated code>

---EXPLANATION---
<explanation>

Code:
{code}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[
                {"role": "user", "content": prompt}
            ],
        )

        output = response.choices[0].message.content.strip()

        if "---TRANSLATED CODE---" in output and "---EXPLANATION---" in output:
            translated = output.split("---TRANSLATED CODE---", 1)[1].split("---EXPLANATION---", 1)[0].strip()
            explanation = output.split("---EXPLANATION---", 1)[1].strip()
        else:
            translated = output
            explanation = "Explanation could not be separated cleanly."

        return {
            "translated_code": translated,
            "explanation": explanation
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")