module.exports = {
  apps: [
    {
      name: "backend",
      script: "./venv/Scripts/python.exe",
      args: "backend/manage.py runserver 0.0.0.0:8000",
      cwd: "./"
    },
    {
      name: "frontend",
      script: "cmd",
      args: "/c npm run dev",
      cwd: "./frontend"
    }
  ]
};