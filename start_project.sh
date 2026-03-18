#!/bin/bash

echo "Starting Django backend..."

cd backend
if [ -d "../venv/Scripts" ]; then
    source ../venv/Scripts/activate
else
    source ../venv/bin/activate
fi

python manage.py runserver 0.0.0.0:8000 &

cd ..

echo "Starting React frontend..."

cd frontend
npm run dev