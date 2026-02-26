#!/bin/bash

echo "========================================"
echo "  Stopping Services"
echo "========================================"
echo ""

# Kill backend processes
echo "Stopping backend..."
pkill -f "uvicorn app.main:app"

# Kill frontend processes
echo "Stopping frontend..."
pkill -f "vite"

echo ""
echo "All services stopped."
