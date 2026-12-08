FROM python:3.12-alpine

WORKDIR /app

COPY pyproject.toml LICENSE SKILL.md README.md ./
COPY scripts ./scripts
COPY playbooks ./playbooks
COPY resources ./resources
COPY references ./references

ENTRYPOINT ["python3", "-u", "/app/scripts/cineveritas_mcp.py"]
