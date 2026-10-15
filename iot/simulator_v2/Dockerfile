FROM python:3.12-slim

WORKDIR /app

# Prevent Python from buffering stdout/stderr
ENV PYTHONUNBUFFERED=1

COPY iot/simulator_v2/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt --extra-index-url https://download.pytorch.org/whl/cpu

# Copy models and simulator code
COPY iot/models /app/iot/models
COPY iot/simulator_v2 /app/iot/simulator_v2

# Create persistent storage mount directory for SQLite state
RUN mkdir -p /data
ENV DATA_DIR=/data
ENV PORT=8080
EXPOSE 8080

CMD ["sh", "-c", "uvicorn iot.simulator_v2.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
