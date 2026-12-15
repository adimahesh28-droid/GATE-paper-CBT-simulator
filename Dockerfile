FROM node:22-alpine AS ui
WORKDIR /build
COPY package*.json ./
RUN npm ci
COPY frontend frontend
RUN npm run build

FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home gate
COPY --from=ui /build/dist dist
COPY frontend/index.html frontend/calculator.js frontend/
COPY backend backend
COPY questions questions
COPY tools/verified.csv tools/
ENV GATE_DATA=/home/gate/data
USER gate
EXPOSE 8000
CMD ["python","-m","uvicorn","backend.main:app","--host","0.0.0.0","--port","8000"]
