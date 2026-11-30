from huggingface_hub import InferenceClient
from dotenv import load_dotenv
import os

load_dotenv()

client = InferenceClient(
    api_key=os.getenv("HF_TOKEN")
)


def chat_with_paper(paper, question):

    prompt = f"""
You are an expert AI Research Assistant.

Use ONLY the following research paper abstract.

Research Paper:

{paper}

User Question:

{question}

Answer clearly.
If the answer is not available in the paper,
say:

"This information is not mentioned in the paper."

Do not make up information.
"""

    result = client.chat.completions.create(
        model="meta-llama/Llama-3.1-8B-Instruct",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        max_tokens=400
    )

    return result.choices[0].message.content